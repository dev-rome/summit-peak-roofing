# Summit Peak Roofing

A premium one-page website for **Summit Peak Roofing**, a fictional roofing company in Denver, CO.
Built as a portfolio sample to show local business owners what a modern, high-converting contractor site looks like.

> This is a sample website. The business, reviews and numbers are fictional.

## Tech stack

- Plain HTML, CSS and vanilla JavaScript (no frameworks, no build step)
- Google Fonts: Inter Tight (headings) and Inter (body)
- Photos from [Unsplash](https://unsplash.com)
- Deployed on Netlify or Vercel as a static site

## Project structure

```
summit-peak-roofing/
├── index.html          # Page markup
├── styles.css          # All styles (design tokens, layout, components)
├── script.js           # Small vanilla JS (menu, reveals, counters, form)
├── assets/
│   └── images/         # Local images (logo, favicon, social preview)
└── docs/
    ├── design-concept.md   # Palette, type, layout and inspiration
    └── mockup.html         # Approved visual mockup (reference only)
```

## Run locally

No install needed. Open `index.html` in a browser, or serve the folder so paths behave like production:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Workflow

The site is built section by section. Each feature gets its own branch and pull request:

1. Create a branch from `main`, e.g. `feature/header-nav`
2. Build and test the feature (desktop, tablet, mobile, keyboard, reduced motion)
3. Open a pull request, review, then merge into `main`

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `style:`, `chore:`).

## Build plan

- [x] Project setup
- [x] Design tokens and base styles
- [ ] Header and navigation
- [ ] Hero
- [ ] Services
- [ ] Why choose us and counters
- [ ] Recent projects
- [ ] Testimonials
- [ ] Process
- [ ] Service areas
- [ ] Call to action banner
- [ ] Contact form with validation
- [ ] Footer
- [ ] Animations and reduced motion
- [ ] SEO, schema markup and performance pass
- [ ] Accessibility audit and cross-device QA
- [ ] Deploy

## Quality targets

- Responsive at 375px, 768px, 1024px and 1440px with no horizontal scrolling
- WCAG AA color contrast, visible focus states, full keyboard support
- Lighthouse 90+ for Performance, Accessibility, Best Practices and SEO

## Credits

Design inspired by roofing concepts on Dribbble by Orekiln, Wincasoft and FleexStudio. See [docs/design-concept.md](docs/design-concept.md).
