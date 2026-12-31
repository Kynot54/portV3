// Starts the production server for Lighthouse CI, then loads Home once with a
// throwaway Lighthouse run. Without it, the first scored run pays for a cold
// Chrome and server and can drop Home below the 0.95 floor (0.89-0.92 in CI,
// against 0.99-1.00 for the runs after it).
import { spawn } from "node:child_process";

const PORT = "3200";
const server = spawn("npx", ["next", "start", "-p", PORT], {
  stdio: ["ignore", "pipe", "inherit"],
});
server.on("exit", (code) => process.exit(code ?? 1));

let warming = false;
server.stdout.on("data", (chunk) => {
  process.stdout.write(chunk);
  if (warming || !String(chunk).includes("Ready")) return;
  warming = true;
  const warmup = spawn(
    "npx",
    [
      "lighthouse",
      `http://localhost:${PORT}/`,
      "--quiet",
      "--output=json",
      "--chrome-flags=--headless=new",
    ],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  warmup.on("exit", (code) => {
    // A failed warm-up must not hide a real problem: the scored runs still decide.
    if (code) console.error(`Warm-up run failed (exit ${code}).`);
    console.log("Warmed up"); // lighthouserc.json waits for this line
  });
});
