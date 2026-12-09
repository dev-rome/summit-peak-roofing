# Design concept

The approved visual reference is [mockup.html](mockup.html). Open it in a browser at desktop width.

## Location

The business is based in **Tampa, FL** (changed from Denver to match the Florida-style hero photo).
The mockup still shows Colorado towns and hail copy; use the Tampa Bay details below when building sections.

- Service areas: Tampa, St. Petersburg, Clearwater, Brandon, Riverview, Wesley Chapel, Lutz, Largo
- Weather angle: hurricanes, tropical storms, wind uplift and heavy summer rain (not hail and snow)

## Look and feel

Clean, airy and premium. Mostly white and soft gray, a near-black for contrast, and one warm orange accent.
Large rounded photo frames, big confident headlines with tight letter spacing, and pill-shaped buttons.

## Color palette

| Token | Hex | Use |
|---|---|---|
| `--color-ink` | `#111418` | Headings, body text, dark buttons, dark sections, footer |
| `--color-ink-2` | `#1D2229` | Cards on dark sections |
| `--color-ember` | `#F26A2E` | Accent: keywords, arrow circles, icons, highlight card. Large text or icons only on white (3.0:1) |
| `--color-ember-soft` | `#FFF1EA` | Soft accent backgrounds (icon tiles, rating card) |
| `--color-paper` | `#F3F4F6` | Alternate section and form backgrounds |
| `--color-line` | `#E5E7EB` | Borders and dividers |
| `--color-mute` | `#5F6672` | Secondary text (5.8:1 on white, 5.3:1 on paper). Darkened from #6B7280, which fell below AA on paper |
| `--color-white` | `#FFFFFF` | Page background, cards |

Accessibility note: white text is never placed on the orange accent at small sizes. Buttons use ink backgrounds with an orange arrow circle.

## Typography

- Headings: **Inter Tight**, weight 600, letter spacing -0.035em
- Body: **Inter**, weights 400 to 600
- Fluid sizes with `clamp()`:

| Role | Size |
|---|---|
| Token | Role | Size (375px → 1440px) |
|---|---|---|
| `--fs-display` | Hero headline (h1) | 48px → 118px |
| `--fs-h2` | Section headline | 34px → 60px |
| `--fs-statement` | Statement paragraph | 26px → 46px |
| `--fs-h3` | Card title | 20px → 24px |
| `--fs-lead` | Intro text | 17px → 20px |
| `--fs-body` | Body | 16px |
| `--fs-sm` / `--fs-xs` | Small text, labels | 14px / 13px |

All tokens (color, type, spacing, radii, shadows, motion, layers) are defined at the top of `styles.css`.

### Extra colors added with the tokens

| Token | Hex | Use |
|---|---|---|
| `--color-ember-strong` | `#C4501A` | Accent-colored text at small sizes on white (4.7:1) |
| `--color-mute-soft` | `#878E99` | Gray half of two-tone headlines, large text only (3.3:1). Darkened from #A3A9B2, which was 2.4:1 |
| `--color-ember-deep` | `#A2400F` | Accent text on ember-soft badges (5.8:1) |
| `--color-error` | `#B91C1C` | Form error messages (6.5:1) |
| `--color-error-on-dark` | `#FCA5A5` | Form error messages on dark or photo backgrounds (9.6:1 on ink) |
| `--color-star` | `#FFB020` | Rating stars on dark or photo backgrounds |
| `--color-star-strong` | `#B8740A` | Rating stars on light backgrounds (3.8:1, meets 3:1 for graphics) |

## Sections

1. **Header:** logo, see-through pill navigation, phone button. Becomes solid white with a shadow on scroll. Hamburger menu on mobile.
2. **Hero:** dusk house photo in a rounded frame, headline "We build roofs that last.", two buttons, three trust badges, spinning "Free roof inspection" badge, floating booking card and rating card.
3. **Services strip:** scrolling list of services separated by ✳.
4. **Statement:** large two-tone sentence with small photos set inside the text.
5. **Why choose us:** circular crew photo with a Google rating chip and a "15+ years" badge, four benefits and animated counters.
6. **Services:** intro text, accordion list (open item is a dark card) and a tall photo.
7. **Recent projects:** 6 photos in a grid with captions.
8. **Process:** four numbered cards on a dark section, the last one highlighted.
9. **Testimonials:** a large featured customer photo in the middle with review cards and rating stats on each side.
10. **Service areas:** short paragraph and 8 towns.
11. **Call to action:** full-width photo banner with a phone number field and button.
12. **Contact:** contact cards, business hours and the quote request form.
13. **Footer:** logo, links, contact, hours and a large faded "SUMMIT PEAK" wordmark.

## Motion

Subtle and smooth. Only `transform` and `opacity` are animated.

- Hero elements fade and slide in one after another on load
- Sections and cards fade up as they scroll into view, cards staggered
- Counters count up when visible
- Buttons lift with a shadow, cards lift, photos zoom slightly, links get an animated underline
- All motion is turned off for visitors who prefer reduced motion

## Inspiration

| Design | What we took |
|---|---|
| [Roofora by Orekiln](https://dribbble.com/shots/26951049-Modern-Roofing-Website-Design-UI-UX-Designer-Web-Designer) | Framed hero photo, see-through pill nav, dark pill buttons with arrow circle, floating glass cards, featured customer photo in reviews |
| [Apex by Wincasoft](https://dribbble.com/shots/27852695-Roofing-Company-Website-UI-Design) | "Roofs that last." headline with accent keyword, two-tone statement paragraph, services accordion, project grid |
| [Roofpro by FleexStudio](https://dribbble.com/shots/26923068-Roofing-Services-Website-Design) | Scrolling services strip, circular crew photo with rating chip and years badge, numbered steps with a highlighted final step |
