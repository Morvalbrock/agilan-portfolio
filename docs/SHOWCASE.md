# Showcase and demo library

The client-facing showcase lives at `#portfolio` (first menu entry). Working demos open at `#demo/<id>`.
There is no backend and no admin screen: the showcase is managed by editing the files below and
redeploying. Run `npm run test:ci` after any change; the tests enforce the rules in this document.

## Files

| What                                                        | Where                                                      |
| ----------------------------------------------------------- | ---------------------------------------------------------- |
| The owner's real projects listed on the showcase            | `src/data/showcase.ts`                                     |
| Published projects that entries can point at                | `src/data/public.json`                                     |
| Every working demo (one configuration each)                 | `src/demos/data/*.ts`, collected in `src/demos/catalog.ts` |
| The five demo engines and their shared pieces               | `src/demos/`                                               |
| Showcase page, demo page, enquiry options                   | `src/showcase/`                                            |
| Code-drawn previews for real projects                       | `src/showcase/Mockup.tsx`                                  |
| Labels for categories, industries, classifications, buttons | `src/i18n/locales/en.json` and `ta.json`, under `showcase` |

## What is on the showcase

- Real projects, hand-listed in `SHOWCASE`. The mobile apps category holds only the owner's own apps.
- Every demo in `DEMO_CATALOG`, added automatically and labelled "Interactive demo": 15 online stores,
  6 business websites, 6 booking systems, 6 business-software panels and 5 AI assistants. A test checks
  these counts; change it when the numbers are meant to change.

## Add a real project

Add the project to `public.json` first, then add an entry with `projectId` to `SHOWCASE` in
`src/data/showcase.ts`. Its name, summary, features, stack and live link are read from the project, so
they cannot drift. Pick a `category` and `industry` from the lists at the top of the file (to add a new
one, add it to the list and add its label to both locale files) and a `preview`: a `browser` or `phone`
frame with one of the existing layouts and a palette.

## Classification (required, and must be true)

| Value      | Use it only when                                                     |
| ---------- | -------------------------------------------------------------------- |
| `client`   | Work done for a client or employer. Must be a `projectId` entry.     |
| `personal` | The owner's own shipped project.                                     |
| `demo`     | A working demo in this site, with an invented brand and sample data. |

Never label a demo as client work. The tests fail if a `client` entry has no
published project behind it, or if `demo` and `demoId` disagree.

## Timeline and price

Entries accept `timeline` and `priceRange` strings, shown on the card when set. None are set: only the
owner can supply real figures. A test currently asserts that none are published; remove that test when
real figures are added.

## Add a working demo

A demo is a configuration for one of five engines. Add an object to the matching file; it appears on the
showcase, gets its own page at `#demo/<id>` and is covered by the "every demo opens" test.

| Engine        | Add a configuration to         | What the visitor can do                                |
| ------------- | ------------------------------ | ------------------------------------------------------ |
| `StoreDemo`   | `src/demos/data/stores.ts`     | Search, filter, sort, cart, sandbox checkout           |
| `SiteDemo`    | `src/demos/data/sites.ts`      | Home, listing, about and contact pages, sandbox form   |
| `BookingDemo` | `src/demos/data/bookings.ts`   | Choose, pick a date and slot, confirm, cancel          |
| `AdminDemo`   | `src/demos/data/dashboards.ts` | Sign in as Admin or Staff, figures, chart, records     |
| `ChatbotDemo` | `src/demos/data/assistants.ts` | Ask questions; answers from a help file, else handover |

Each configuration has an `id` (unique, used in the address and the enquiry reference), an `industry`,
a card `name` and `summary`, and a `config` with the brand, a `theme` (brand, background, surface, text
and accent colours, optional heading font) and the engine's data. The types in each engine file document
every field.

Rules for demos:

- Use invented brand names and sample data. Do not copy another product's design, text or assets.
- Check the theme's colour contrast: run the browser accessibility pass after adding a theme.
- Engines keep all state in memory. No network calls, no storage, no real payment, no real personal data.
- Engines lay out with container queries (`@sm:`, `@3xl:`, `@5xl:`), not viewport breakpoints, so the
  desktop, tablet and mobile preview frame changes the layout. The same running demo, scaled down, is the
  picture on its showcase card.
- The assistants are simulated: no AI model is connected, and the demo says so.

To build a new kind of demo, add an engine in `src/demos`, a case in `src/demos/index.tsx`, and its
engine key in `src/demos/catalog.ts` and `ENGINE_CATEGORY` in `src/data/showcase.ts`.

## Enquiries

"Request similar project" opens the visitor's email or WhatsApp with the project name, category and
reference (the entry `id`) already written (`src/showcase/enquiry.ts`). Nothing is sent from the site and
nothing is recorded, so views and enquiries are not tracked. Tracking would need an analytics or backend
service, which this project does not use.
