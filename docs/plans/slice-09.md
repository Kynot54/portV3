# Slice 9: Home design uplift

**Source:** the Impeccable critique of Home (2026-12-03), saved in `.impeccable/critique/2026-12-03T18-27-44Z__src-app-page-tsx.md`. Home scored 23/32.

**Kyle's calls (2026-12-03):**

- Fix the accent and the proof hierarchy first.
- The hero buttons become a neutral solid plus an outline, so only the nav Contact pill is green.
- Scope is all P1 findings, then the P2s.
- The résumé link, the headshot and the subhead copy wait for his call.

## Approach

Run the Impeccable commands in this order, one commit each. Every step is checked against `DESIGN.md`, whose One Signal rule is binding.

1. **quieter (F1).**
   - Add a `solid` button variant: foreground fill, background text, no glow.
   - The hero "Get in touch" and the Contact section button use it.
   - The band's moving points turn grey (`--te-strong`), and their glow is removed.
   - The "Open to work" dot and the nav pill stay green.
2. **typeset (F5, F10).** Card results lead as large figures. The hero proof line uses sentence-case body text. The H1 cap rises.
3. **layout (F3, F8, F9, F13).** The band shrinks and sizes to its art, so a project shows in the first viewport at 1440 and 390. Section rhythm varies. About gets a layout, with a `TODO(kyle)` headshot slot.
4. **animate (F4).** The band gets a pause control and pauses while off screen (WCAG 2.2.2).
5. **clarify (F14, F15, F18).** A card hover cue, an "All projects" link, and a theme label that names its state.
6. **polish, then critique again.**

## Alternatives considered

- **Keep the hero button green and drop the nav pill on Home.** Rejected: the pill is a binding brand commitment.
- **Turn one band point green.** Rejected: any accent besides the pill and the dot breaks the One Signal rule.

## Risks

- **Existing tests assert `bg-primary` on the hero and Contact buttons.** They are rewritten first, to the new rule.
- **The neutral solid button must stay ≥ 4.5:1 in both themes.** Foreground on background already is.
- **Lighthouse and axe must stay at 100 for accessibility.** Both run before the PR.
