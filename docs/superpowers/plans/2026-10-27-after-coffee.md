# After Coffee Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Implement in this session; the user has approved execution and has not requested delegation.

**Goal:** Build the approved local After Coffee preview.
**Architecture:** Static Astro page, one typed public menu file, reusable original SVG artwork, and small native scripts for filtering and mobile navigation.
**Tech Stack:** Astro, TypeScript, CSS; existing Playwright runtime for checks.
**Spec:** `docs/superpowers/specs/2026-10-27-after-coffee-design.md` (approved 27 October 2026).

## Global constraints

- No public prices, recipes, invented claims, CMS, payments, or deployment.
- Real logo and shop photo; custom symbolic drink art.
- All 29 drinks, three categories, accurate serving options.
- Respect keyboard access, narrow screens, reduced motion, and JavaScript-disabled browsing.

## Review focus

- Iced-only drinks must never acquire a hot option.
- Filtering must preserve focus and announce the visible count.
- Long drink names must wrap at 320px without overflow.
- Mobile navigation must close on selection and Escape.
- Private source prices and source notes must stay outside the build.

### Task 1: Data and foundation

Files: `package.json`, `astro.config.mjs`, `.gitignore`, `src/data/menu.ts`, `tests/menu.test.mjs`.
- [x] Add a data check for exact names, category totals, availability, and no public price fields; verify it fails before adding the menu.
- [x] Install Astro and the focused Playwright test runner, create the typed menu from the verified source, and pass the check.

### Task 2: Website and custom art

Files: `src/pages/index.astro`, `src/components/DrinkArt.astro`, `src/styles/global.css`, `public/images/`.
Interface: menu exports the complete drink list and category definitions; art receives each drink's stable ID.
- [x] Create a bespoke editorial layout, distinct SVG motifs, accessible filters, serving labels, and visit/contact sections.
- [x] Copy only approved brand images into public assets and add self-hosted licensed fonts where available.
- [x] Build and check that private data, prices, and source files are absent.

### Task 3: Browser review and handover

Files: `tests/browser.spec.cjs`, `README.md`; screenshots under `work/qa/`.
- [x] Test desktop/mobile rendering, all filter results, keyboard operation, navigation, no-JavaScript content, long names, and missing public prices.
- [x] Inspect screenshots and fix observed defects; verify the unchanged final build once.
- [x] Keep a local preview running and give concise run instructions and genuine limitations.

Verification: production build passed; two menu-data tests and five Edge browser tests passed. Screenshots are under `work/qa/`. The local static preview responds at `http://127.0.0.1:4322`. Staff editing and public deployment remain deferred.
