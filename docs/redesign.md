# Learny Labs redesign

The site uses the existing logo, black, white, and neutral grays. Google sign in retains Google's colored logo. Copy describes Learny Labs as a general learning tutor and uses plain English.

## Pages

- `/`: server rendered hero with a classroom preview, how lessons work, transcript/diagram/simulation/quiz/material previews, a comparison table, public pricing cards, FAQ, and footer.
- `/login`: equal rectangular Google and Learny Labs buttons. The desktop illustration stays within the viewport. Mobile shows the form with a compact brand header.
- `/login?mode=register`: existing verification and registration flow with compact spacing.
- `/contact`: existing contact form.
- `/design`: classroom and learning tool presentation references.

## Product previews

`ProductPreview` reuses the classroom board, transcript, quiz, and upload CSS modules. Example percentages and study notes illustrate real interfaces. The previews do not invoke a classroom, microphone, upload, or quiz submission. There are no simulated session IDs, playback controls, or language course tabs. The previous lesson player is no longer mounted on the homepage.

The board learning-card renderers and backend normalization introduced in the original redesign remain available in the classroom. Marketing previews now include the same diagram and simulation capabilities without starting a live classroom session.

## Loading

Public pages do not mount the workspace shell. The shell loads dynamically where it is needed. Google sign in only mounts on login and workspace pages. Homepage pricing loads shortly before it enters the viewport, keeping it out of the initial page work. Guest pricing does not mount account billing history. Two shared font families replace ten font downloads. The login illustration uses the existing 97 KB WebP; the social image now shows a classroom calculation.

## Payments and authentication

Pricing, checkout, account, and payment handlers are unchanged. Payment styling uses neutral colors and the shared typography. Amounts, plans, credit mechanics, policy text, credential handling, and reconciliation remain in their existing code. Payment return handling remains mounted on public pages.

Pricing is public on both the main domain and workspace domain. Guests can view all active plans; choosing a payment action still sends them through sign in before checkout.

## Verification

Production build, strict TypeScript, and lint passed. All 185 frontend tests passed. Chrome checks at 1366 × 768 and 1440 × 900 confirm desktop login and registration fit without scrolling. Checks at 320, 360, 390, and 768 pixels confirm no horizontal overflow or broken images. Google and Learny Labs buttons match at 44 pixels high, with widths following the form. Homepage checks confirm no Google sign in script, language tabs, or displayed session IDs. Navigation, FAQ, email login, and recovery form switching work. The pricing API redirects guests to login in this local environment, so authenticated payment layouts have not been browser verified. Live sign in and checkout submissions require real credentials and are not exercised by layout checks. Local paint timings do not establish deployed performance.
