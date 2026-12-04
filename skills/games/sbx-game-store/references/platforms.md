# Store platforms — requirements cheat sheet

Checked against official docs in December 2026. Stores change specs: **confirm against the linked page before exporting or committing to dates**, and tell the developer when you couldn't. Values marked *(approx.)* or *(community advice)* are not official.

## Contents
- Steam (page, assets, demo, Next Fest)
- itch.io
- Web portals
- Mobile (App Store, Google Play)
- Console

## Steam

Official: [assets](https://partner.steamgames.com/doc/store/assets) · [Coming Soon](https://partner.steamgames.com/doc/store/coming_soon) · [release dates](https://partner.steamgames.com/doc/store/release_dates) · [review process](https://partner.steamgames.com/doc/store/review_process) · [trailer](https://partner.steamgames.com/doc/store/trailer) · [tags](https://partner.steamgames.com/doc/store/tags) · [description](https://partner.steamgames.com/doc/store/page/description) · [content survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey)

**Timeline rules**
- Steam Direct fee per app (check the current amount), paid before the app exists.
- Store page review: complete the **store page checklist** and submit **at least 7 business days** before you want the Coming Soon page live (review usually takes 3–5 business days).
- The **Coming Soon page must be live at least 2 weeks** before release (Early Access too).
- Within 14 days of the release date, the date can't be changed without contacting Valve; delaying more than 24 h inside that window drops the game from the release calendar.
- The store page is reviewed before the build; the build has its own review (the docs give no fixed duration — leave slack).
- **Content survey / AI disclosure**: covers AI-generated content that *ships with the game and is consumed by players* — pre-generated (describe it) and live-generated (describe the guardrails). Tools used only for efficiency (e.g., coding assistants) aren't its focus. The developer answers it; prepare the facts.
- Page honesty: **at least 5 screenshots tagged as gameplay**, which Valve checks against the build; concept art only if tagged as concept art; features not in the build must be **clearly labeled as planned**.

**Graphical assets** (current sizes since Aug 2024; old sizes refused)

| Asset | Size | Required | Notes |
|---|---|---|---|
| Header capsule | 920×430 | yes | logo + art; readable small |
| Small capsule | 462×174 | yes | logo fills most of it |
| Main capsule | 1232×706 | yes | front-page features |
| Vertical capsule | 748×896 | yes | seasonal sales |
| Screenshots | **min** 1920×1080, 16:9 | ≥ 5 gameplay | real gameplay |
| Page background | 1438×810 | optional | low-contrast art |
| Library capsule | 600×900 | yes | |
| Library header | 920×430 | yes | |
| Library hero | 3840×1240 | yes | artwork only, no logo/text |
| Library logo | 1280 wide and/or 720 tall, transparent PNG | yes | |
| **Trailer** | up to 1920×1080, 30/60 fps, H.264 + AAC, 5000+ Kbps, 16:9 preferred | **yes** | first trailer primarily gameplay; *(community advice: gameplay within the first ~5 s)* |

Capsules carry the game's logo and artwork only (no review quotes, award badges or "sale" text).

**Text**
- Short description: plain text, "a few hundred characters" *(approx. 300 in the dashboard)*.
- Long description ("About this game"): headings, lists, images and GIFs; each image < 5 MB, all images/GIFs together < 15 MB; no external links, QR codes or fake Steam buttons.
- Tags: only the **top 20** are shown and used; the top 5 should describe the game clearly; some filters use the first 15.
- Supported languages (interface / full audio / subtitles), system requirements, content descriptors, age ratings.

**Demo** — a separate app attached to the base game, with its own store presence and its own build review. Its page inherits from the base game's.

**Steam Next Fest** ([rules](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest))
- The game must be **unreleased**; it needs a public Coming Soon page and a **public demo** when the festival starts.
- A title can take part **only once**.
- Demo build submitted for review **≥ 5 weeks** before the festival if it will be public before the press preview, or **≥ 3 weeks** if public just before the festival.
- Registration deadlines and dates are on each edition's page — **look them up; never invent them**.

## itch.io

Official: [getting started](https://itch.io/docs/creators/getting-started) · [HTML5](https://itch.io/docs/creators/html5)

- Cover image: **630×500** recommended (315:250 ratio; minimum 315×250).
- Screenshots: 3–5 recommended, any size (GIFs work well).
- Banner *(community advice: ~960 px wide, ≤ 3 MB)*.
- HTML5 games: set **Kind of project = HTML**, upload a ZIP containing `index.html` (put it at the root), tick "This file will be played in the browser" on that ZIP, then set embed options (viewport size = game resolution, fullscreen button, mobile-friendly if it applies).
  - Limits: ≤ 1,000 files, ≤ 500 MB extracted, ≤ 200 MB per file, paths ≤ 240 characters.
  - **File names are case-sensitive** on itch's servers — a common failure for builds made on macOS/Windows.
  - Paths must be relative (Vite: `base: './'`).
- Pricing: free, paid, or pay-what-you-want; the developer sets the revenue share.
- Devlogs: posts attached to the page, good for updates.

## Web portals (CrazyGames, Poki, Newgrounds…)

Each has its own SDK, size and ad rules — read the portal's developer docs. Common expectations: small initial download, fast first frame, no own ads or external links, mute when the tab loses focus, touch support, SDK hooks for gameplay start/stop and ads, a submission review.

## Mobile

- **App Store** ([screenshot specs](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/)): Apple Developer Program (annual fee). Screenshots, 1–10 per size, no alpha: iPhone with Dynamic Island (e.g., 1206×2622 or 1179×2556 portrait, or landscape equivalents) required; iPad 13" (2064×2752 or 2048×2732) if the app runs on iPad. App icon 1024×1024 without alpha, in the build's asset catalog. Privacy details, age rating, app review.
- **Google Play** ([graphic assets](https://support.google.com/googleplay/android-developer/answer/9866151) · [testing requirement](https://support.google.com/googleplay/android-developer/answer/14151465)): one-time registration fee. Icon 512×512 32-bit PNG ≤ 1024 KB; feature graphic 1024×500 JPEG/24-bit PNG (no alpha); 2–8 phone screenshots — for games, ≥ 3 at 16:9 and ≥ 1920×1080 for large-format placements. Data-safety form, content rating questionnaire, target API level. **Personal accounts created after 13 Nov 2023 must run a closed test with ≥ 12 testers opted in for ≥ 14 continuous days** before applying for production — put it in the timeline.

## Console

Needs a developer-program application per platform and certification under NDA — note it as a later step; out of scope here.
