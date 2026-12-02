# my-portfolio

Personal portfolio of **Rajnandani Kumari**, AI/ML engineer and full-stack developer (B.Tech CSE, class of 2027).

**Live site:** https://rajnandani1234.github.io/my-portfolio/

[![CI/CD](https://github.com/Rajnandani1234/my-portfolio/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/Rajnandani1234/my-portfolio/actions/workflows/ci-cd.yml)

## Built with

- Plain HTML, CSS and vanilla JavaScript: no framework, no build step
- Fonts: Inter Tight, Inter and JetBrains Mono (Google Fonts)
- Hosted on GitHub Pages, deployed by GitHub Actions

## CI/CD

Every push and pull request runs [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml):

1. **Check** – validates the HTML with [html-validate](https://html-validate.org) and runs
   `scripts/check-links.mjs`, which fails on any broken internal file link or `#anchor`.
2. **Deploy** – only on `main`, and only if the checks pass: publishes the site to GitHub Pages.

Run the same checks locally before pushing:

```bash
npx html-validate@8 index.html 404.html
node scripts/check-links.mjs
```

## Features

- Full-screen menu, scroll reveals and counting numbers
- Draggable "Let's see my work" project carousel
- Case studies with problem, approach and results
- Testimonials slider, live local clock in the footer
- Contact form (opens the visitor's email app, or posts to a form service if `action` is set)
- Responsive from phones to wide screens, respects reduced-motion settings

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page content and SEO tags |
| `style.css` | Layout, colours, type and animations |
| `script.js` | Menu, carousel, counters, clock, contact form |
| `404.html` | Not-found page for GitHub Pages |
| `photo.webp` | Profile photo |
| `.github/workflows/ci-cd.yml` | CI checks + Pages deployment |
| `scripts/check-links.mjs` | Internal link and anchor checker |
| `.htmlvalidate.json` | HTML validator settings |
