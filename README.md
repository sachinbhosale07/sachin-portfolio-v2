# Sachin Bhosale — The Work

A separate second portfolio for Sachin Bhosale. Its portrait-led composition, large compressed typography, primary colors and scrolling narrative follow the supplied Daddy Yankee website reference. The original portfolio at https://sachinbhosale07.github.io/ is independent.

## Run locally

Requires Node.js 22 or newer.

```sh
npm ci
npm run build
npm run check
npm run dev
```

Open http://127.0.0.1:4173/.

## Content and structure

- `src/index.html`: page sections and semantic structure.
- `src/styles.css`: visual system and responsive layouts.
- `src/app.js`: project filters, case studies, contact form and motion.
- `src/content-source.json`: source content for 15 professional cases, four early projects, 12 capabilities and six services.
- `src/assets/`: local portraits, project media, fonts and resume.
- `dist/`: complete static website; works at a root or repository subpath.

`npm run build` sanitizes the content exported into the public `data.json`. Private repository inventory and research notes are excluded.

## Motion

GSAP, ScrollTrigger, SplitText and Lenis run locally. The portrait entry uses a custom WebGL dissolve with a standard transition fallback. Other scenes use masked text reveals, scroll-linked imagery, rolling years, a rotating spiral, textured section edges and sketch hover filters. The motion control and system reduced-motion preference are supported. All links and project content work with motion disabled.

## Contact

The contact form retains the Getform endpoint from Sachin's existing portfolio. Failed submissions retain the draft and show direct email as a fallback. Automated/browser verification does not send a real message.

## Media and fonts

The user-approved hero portrait is retained, with four additional editorial portraits generated using built-in Imagegen. Each section has a different outfit, pose and image, with the approved original portrait guiding body proportions. The selected prompts and section mapping are retained in `docs/portrait-prompts-final.json`. They are editorial illustrations of the portfolio owner rather than documentary photographs. Thirteen live project homepages were captured with Firecrawl, and four early project interfaces were rendered from their original public repositories. Capture sources are listed in `docs/homepage-screenshots.json`. Projects without a public homepage retain their existing project artwork. Fonts are Anton, Inter Tight and Bodoni Moda, served locally. Animation package notices remain with the vendor files.

## Deployment

Deploy the contents of `dist/` as a static website. The GitHub Pages workflow publishes `dist/`; the Sites hosting manifest also points there. No database, secret or API key is required.
