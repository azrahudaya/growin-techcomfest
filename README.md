# growin'

[![HTML](https://img.shields.io/badge/HTML-plain-e34f26?logo=html5&logoColor=white)](#)
[![CSS](https://img.shields.io/badge/CSS-one_stylesheet-1572b6?logo=css3&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-no_build_step-f7df1e?logo=javascript&logoColor=black)](#)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-f38020?logo=cloudflare&logoColor=white)](https://growin-techcomfest.pages.dev)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-100_accessibility-1f9d55)](#)
[![License](https://img.shields.io/badge/license-MIT-black)](LICENSE)

Landing page for **growin'**, a wellbeing app concept built for Techcomfest 2027 by Team Azra Larping, Universitas Gunadarma.

Live: https://growin-techcomfest.pages.dev

## What it is

The concept answers one brief: a person who works and studies, skips meals under deadline, forgets water, and notices stress a week late. The page exists to make that idea legible in ten seconds, then hand over to a Figma prototype.

Everything on the page is real markup. The phone screens, the notification card, the energy chart and the crew list are HTML and CSS, so they can move instead of sitting in a screenshot. Only the app screenshots inside the rail are images.

## Tech

- plain HTML, one stylesheet, two scripts
- Space Grotesk, self hosted
- CSS container queries and `cqi` units for the sliced screens
- no framework, no bundler, no build step
- Cloudflare Pages

## Run

```bash
python3 -m http.server 8477
# open http://127.0.0.1:8477
```

## Structure

```
index.html          landing page
css/style.css       one stylesheet, design tokens at the top
js/config.js        prototype link
js/main.js          animations, ladder tabs, mascot swaps
docs/               process notes, seven pages
assets/screens/     app screens used as reference and in the rail
assets/mascots/     static and animated SVG characters
assets/icons/       interface icons
screenshots/        captures used in this README
```

## Screenshots

![Landing page](screenshots/landing.png)

![Feature cards](screenshots/features.png)

![Process notes](screenshots/process-notes.png)

<img src="screenshots/mobile.png" width="300" alt="Mobile layout at 390px" />

## Process notes

`/docs` holds six chapters and nineteen sections on how the thing was made: the survey of 53 people, eight interviews, the four state ladder, the visual system, the thirty-eight screens, and the parts that are still missing.

Open it at `/docs/` on the live site.

## Notes on the numbers

Survey figures come from the team's own preliminary survey, 53 respondents aged 18 to 35, collected in November 2026. Every screen shows simulated data. No real users, no retention claims, no testimonials.

## License

MIT. See [LICENSE](LICENSE).
