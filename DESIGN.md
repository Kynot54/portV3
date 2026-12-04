---
name: kwhynott.dev
description: Kyle Whynott's portfolio. A black field, one lit signal.
colors:
  signal-green: "#39ff14"
  signal-magenta: "#ff0080"
  on-signal: "#000000"
  night: "#000000"
  night-surface: "#0a0a0a"
  night-raise: "#171717"
  night-line: "#262626"
  night-text: "#f5f5f5"
  night-muted: "#8a8a8a"
  paper: "#ffffff"
  paper-raise: "#f5f5f5"
  paper-line: "#e5e5e5"
  paper-text: "#0a0a0a"
  paper-muted: "#6b6b6b"
  keyword-blue-night: "#60a5fa"
  keyword-blue-paper: "#1d4ed8"
  error-night: "#f87171"
  error-paper: "#dc2626"
typography:
  display:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 0.9rem + 4.2vw, 3.75rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.2rem + 1.5vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.6vw, 1.375rem)"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.14em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "18px"
  full: "9999px"
spacing:
  unit: "4px"
  gutter: "clamp(1rem, 4vw, 2rem)"
  section: "clamp(3rem, 8vw, 6rem)"
components:
  button-primary:
    backgroundColor: "{colors.signal-green}"
    textColor: "{colors.on-signal}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-primary-light:
    backgroundColor: "{colors.signal-magenta}"
    textColor: "{colors.on-signal}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-solid:
    backgroundColor: "{colors.night-text}"
    textColor: "{colors.night}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.night}"
    textColor: "{colors.night-text}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  nav-pill:
    backgroundColor: "{colors.night}"
    textColor: "{colors.night-text}"
    rounded: "{rounded.full}"
    padding: "6px 6px 6px 8px"
  card-work:
    backgroundColor: "{colors.night}"
    textColor: "{colors.night-text}"
    rounded: "{rounded.xl}"
    padding: "20px"
  input-field:
    backgroundColor: "{colors.night}"
    textColor: "{colors.night-text}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  chip-tag:
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
---

# Design System: kwhynott.dev

## Overview

**Creative North Star: "The Signal in the Dark"**

The site is a black field with one lit signal. Everything a visitor reads (names, projects, results) sits in calm whites and greys. One element per screen glows in Signal Green, and that element is the next thing to do. The darkness isn't moody; it's the quiet that lets the signal be found instantly.

The mood is calm, exact, and one bright signal. Boldness comes only from the accent, never from decoration: no gradients, no textures, no competing colours. Precision lives in the details: fluid type that is always the right size, mono micro-labels that read like instrument markings, and hairline borders that structure the page without adding weight. Light mode keeps the same discipline on white paper. The signal turns Signal Magenta and drops its glow.

The one image with motion is the hero's "three eras" line: a single hairline that runs from an analog sine through a digital square wave into AI. It is static under reduced motion.

**Key Characteristics:**

- One loud colour per screen: Signal Green in dark mode, Signal Magenta in light mode. Everything else is greyscale.
- Dark by default. Light follows the system, and a three-way toggle overrides it.
- Flat surfaces, structured by hairline borders and tonal steps. The glow is the only light effect.
- Geist for everything you read, and Geist Mono for small uppercase labels.
- Blue is reserved for meaning: keyword underlines and the focus ring.

## Colors

The palette is greyscale with a single signal, plus one functional blue.

### Primary

- **Signal Green** (`signal-green`): the dark-mode accent. It marks the one accent action, the Contact pill in the nav (and the Send button on the Contact page, where the pill is current), plus the "Open to work" dot. Nothing else. Glows softly in dark mode.
- **Signal Magenta** (`signal-magenta`): the light-mode accent, in the same roles. A flat fill with no border and no glow. It is 3.8:1 on white, which passes the 3:1 bar for interface parts but not body text, so it never carries text on its own.
- **On Signal** (`on-signal`): text on either accent is always black.

### Neutral

- **Night** (`night`): the dark-mode page background, pure black.
- **Night Surface** (`night-surface`): cards and popovers in dark mode, a barely lifted black.
- **Night Raise** (`night-raise`): muted fills and hover surfaces in dark mode.
- **Night Line** (`night-line`): hairline borders and input outlines in dark mode.
- **Night Text** (`night-text`) / **Night Muted** (`night-muted`): body text and secondary text in dark mode.
- **Paper** (`paper`), **Paper Raise** (`paper-raise`), **Paper Line** (`paper-line`), **Paper Text** (`paper-text`) and **Paper Muted** (`paper-muted`): the same roles in light mode.

### Functional

- **Keyword Blue** (`keyword-blue-night` / `keyword-blue-paper`): the underline under in-text links and keywords, and the focus ring. It is never a fill and never a button.
- **Error** (`error-night` / `error-paper`): form errors only.
- **Tag categories** (`--tag-*` in `src/app/globals.css`): five soft hues (cyan, yellow, purple, orange and rose) used only on blog tag chips. They are neon text on black in dark mode, and deep text on pale fills in light mode.

### Named Rules

**The One Signal Rule.** Each screen has at most one accent element that asks for action. Two accent elements on one screen are a defect, not a variation.

**The Blue Means Meaning Rule.** Blue only marks keywords and focus. If something blue isn't a link, a keyword or a focus ring, it's wrong.

**The Token Accent Rule.** Never write the accent as a raw hex or rgb value in components. Use `bg-primary`, `text-primary`, `accent-glow` or `var(--primary)`. Raw values are allowed only in `globals.css`, the favicon and app icon (`icon.svg`, `apple-icon.tsx`) and the OG card (`og-card.tsx`), which can't read CSS variables. Why: a hard-coded green skips the light-mode swap to magenta, and it hides accent use from a search for the token, which is how The One Signal Rule gets broken quietly. Checked by `tests/unit/design-rules.test.ts`.
<!-- 2026-12-03: Kyle, "Single loud accent" stays binding (2026-12-02); reason inferred, approved with "write all". -->

## Typography

**Display Font:** Geist (with system-ui fallback)
**Body Font:** Geist (with system-ui fallback)
**Label/Mono Font:** Geist Mono (with ui-monospace fallback)

**Character:** one neutral, precise sans for everything you read, with its mono sibling for small labels. The pairing reads as engineered rather than styled.

### Hierarchy

- **Display** (bold, fluid 30→60 px, 1.05, `text-hero-xl`): Home's hero headline only. Tight tracking, balanced lines. Other pages' h1 use `text-hero` (bold, fluid 30→44 px, 1.1).
- **Headline** (bold, fluid 24→32 px, 1.2): section headings such as Selected Work, About and Contact. Title Case (see The Title Case Rule).
- **Title** (semibold, fluid 18→22 px, 1.3): card and entry titles.
- **Body** (regular, fluid 16→18 px, 1.6): reading text. Lead paragraphs cap at about 36rem, or 42rem in About.
- **Label** (mono, 12 px, 0.14em, UPPERCASE): short micro-labels only, such as card kickers, tag chips and the "Open to work" line. Never for proof or sentences: those read slowly in mono caps.

### Named Rules

**The Proof Reads Loudest Rule.** Measured results are set in the text colour at medium weight; the sentence describing what was built stays muted. Work cards split their summary this way automatically.

**The Title Case Rule.** Label headings (h1–h3) use Title Case. Capitalize the first word, nouns, verbs, adjectives and proper nouns. Lowercase articles, prepositions, conjunctions, "that" and phrasal-verb particles: "AI that Takes on Repetitive Work", "Built with", "See It in Action", "Sign in". These keep their own case: sentence headlines (the h1 on Home and Services), project and post titles, headings inside MDX, buttons and links ("Book a call") and metadata titles. Why: Kyle's style call. Checked, partly, by `tests/unit/design-rules.test.ts` (literal heading text only).
<!-- 2026-11-27: Kyle corrected "That" and "On" to lowercase in Slice 8 headings. -->

**The Fluid Type Rule.** Type sizes come from the fluid scale (`text-hero-xl`, `text-hero`, `text-h2`, `text-h3`, `text-body-fluid`, `text-body-sm`, `text-micro`). Don't use fixed one-off sizes for content text.

## Layout

The layout is a single centred column, capped at `max-w-5xl` (64rem) for sections and `max-w-3xl` for the nav pill. Side padding uses the fluid `gutter`, and the space between sections uses the fluid `section` step. Everything else sits on a 4 px grid.

Section rhythm is not uniform. Selected Work follows the hero closely, so a project shows on the first screen at 1440×900 and 390×844. After that, every section is one `section` gap apart (`pb-section` only), so no gap doubles up. The three-eras band sizes to its 6:1 art, capped at 56rem wide, and is hidden below 640 px. Work cards are two columns from 768 px and three from 1024 px.

The hero is centred. Sections below it are left-aligned within the column, and work cards sit in a responsive grid.

The nav is a fixed pill floating 12 px from the top. `scroll-padding-top: 6rem` keeps focused and anchored elements clear of it.

Below 640 px, the nav collapses to the logo, the Contact pill and a menu button, and the menu drops down as a rounded panel. Contact stays visible and never hides inside the menu. Every layout scales with fluid values rather than jumping at breakpoints.

## Elevation & Depth

The site is flat. Depth comes from tonal steps (Night, then Night Surface, then Night Raise) and from 1 px hairlines, not shadows.

There are only two exceptions. The accent glow in dark mode is a light source, not a shadow. And the mobile menu panel uses a soft drop shadow because it floats over content. The nav pill separates itself with a 95% opaque background and a backdrop blur.

### Shadow Vocabulary

- **Signal glow** (`--glow`: `0 0 22px rgba(57,255,20,.55), 0 0 2px rgba(57,255,20,.9)`): dark-mode accent elements at rest. It is static and never animated.
- **Signal glow, strong** (`--glow-strong`: `0 0 30px rgba(57,255,20,.72), 0 0 3px rgba(57,255,20,1)`): hover on accent elements in dark mode.
- **Menu lift** (Tailwind `shadow-lg`): the mobile menu panel only.

### Named Rules

**The Only Light Rule.** The glow belongs to the signal. Nothing else on the page emits light, and in light mode nothing glows at all.

## Shapes

Shapes are softly rounded rectangles, with a base radius of 10 px. Pills are fully round, and they are reserved for navigation-level things: the nav bar, the Contact link, the menu button and tag chips. Cards use the larger 14 px radius, and buttons and inputs use 8–10 px.

Borders are always 1 px hairlines in the theme's line colour. Hovering a card darkens its border toward the text colour, and nothing else moves.

## Components

### Buttons

- **Shape:** gently rounded (10 px). The hero and contact calls to action are 44 px tall with 20 px of side padding, which meets touch-target size.
- **Accent (`default`):** an accent fill with black, semibold text, used only for the screen's one signal (the nav Contact pill, Send on /contact). It glows in dark mode and is flat magenta in light mode. Hover brightens it by 10%, and in dark mode the glow strengthens. Pressing dims it slightly.
- **Solid (`solid`), the neutral primary:** a text-colour fill with page-colour semibold text (white on black in dark mode, black on white in light mode). Hover drops it to 85%. Use it for a primary action on a screen that already has its signal, such as the Home hero's "See my work" (the nav's Contact pill already carries the signal, so the hero's "Get in touch" is the outline).
- **Outline (secondary):** a 1 px grey border with body-colour text on the page background. Hover fills it with the raise tone. It's never blue and never the accent.
- **Focus:** a 2 px Keyword Blue outline with a 2 px offset, on every interactive element.

### Chips

- **Style:** a mono uppercase label in a full pill with a hairline border.
- **Tag categories:** blog tags take their category colour for the text and border tint, with a black fill in dark mode or a pale fill in light mode. Uncategorised tags stay grey.

### Cards / Containers

- **Corner Style:** 14 px.
- **Background:** the page background, with no fill of its own.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** a 1 px hairline. Hovering moves it to 30% of the text colour.
- **Internal Padding:** 20 px. The work card stacks a 16:9 thumbnail, a mono kicker, a semibold title and a muted summary. On mouse devices, the project clip plays in the thumbnail on hover or focus.

### Inputs / Fields

- **Style:** a 1 px input-line border, 8 px radius, the page background, 16 px text (so iOS never zooms), and muted placeholder text.
- **Focus:** the global Keyword Blue focus ring.
- **Error:** the border turns to the error colour, with an error message below the field that is announced and focusable.

### Navigation

- **Style:** a floating, fully rounded pill with a hairline border, 95% opaque background and backdrop blur, centred and capped at `max-w-3xl`. The bold **KW** wordmark sits on the left (its accessible name is "KW, Kyle Whynott, home"). Then come Work and Blog as quiet text links, and Contact as the accent pill.
- **States:** the current page is marked with `aria-current`. Hover uses the raise tone.
- **Mobile:** below 640 px, it shows the logo, the Contact pill and a 44 px round menu button. The menu panel drops down with a short fade and slide, which is instant under reduced motion.

### Three Eras (signature)

The hero's single hairline runs analog (sine) → digital (square) → AI, carrying travelling points in the text colour. Mono micro-labels name the three eras under it. It is the site's one ambient motion: a hairline Pause/Play pill sits in its top-left corner, it pauses while off screen, and it renders as a static frame under `prefers-reduced-motion`. It is hidden below 640 px.

**The Band Exception.** The three-eras band is the one place a dot grain and a moving veil are allowed: the brief asked for an original dithered hero visual. Nothing else gets a texture or a gradient.

## Do's and Don'ts

### Do:

- **Do** give each screen exactly one accent element, and make it the primary action.
- **Do** keep everything that isn't the signal in the greyscale tokens.
- **Do** use Keyword Blue only for keyword underlines and the 2 px focus ring.
- **Do** build depth from tonal steps and 1 px hairlines.
- **Do** use the fluid type scale and the `gutter` and `section` spacing tokens.
- **Do** make every motion static under `prefers-reduced-motion`. Nothing flashes more than three times a second.
- **Do** keep text on the accent black, in both themes.

### Don't:

- **Don't** add a second loud colour, a gradient, or a texture (outside the Band Exception). They compete with the signal.
- **Don't** make the glow animate or pulse, and don't use it in light mode.
- **Don't** make secondary buttons blue or accent-coloured.
- **Don't** hide the Contact pill inside the mobile menu.
- **Don't** use Signal Magenta for body text, because it fails 4.5:1 on white.
- **Don't** add drop shadows to cards or sections.
