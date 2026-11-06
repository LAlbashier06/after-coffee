# After Coffee: version-one build brief

## Purpose and agreed scope

Build a quiet, minimalist website for After Coffee PH that helps visitors explore the drinks, find the shop, and contact it through Facebook/Messenger. Deliver a local preview for review before any public deployment.

Show no prices. Do not ship price values in the public menu data. Staff editing, optional prices, ordering, payments, customer accounts, and a CMS are deferred. Keep drink information in one structured file so a future editor can replace that source without redesigning the site.

## Visual direction

Use the shop's actual emblem and Facebook cover photo. Build around warm sand, taupe, deep brown, and a restrained terracotta accent drawn from those assets. Use generous spacing, readable type, fine dividers, and a calm editorial hierarchy. Font selection and exact layout are implementation decisions, not claims about the shop's existing brand fonts.

Draw a coherent set of original SVG drink illustrations for this project, with distinct motifs inspired by the supplied drink names. These are symbolic artwork, not photographs or evidence of ingredients, presentation, or portion sizes. Do not copy another website's composition, icon pack, or illustrations. Do not claim worldwide uniqueness.

## Page and behavior

1. A compact header with the authentic emblem, shop name, and accessible navigation.
2. An opening section combining the real shop photograph with the supplied phrase “Coffee after anytime.” and a clear route to the menu.
3. A small introduction to the five drinks categorized as Signature in the supplied menu; do not label them bestsellers.
4. The full 29-drink menu with Coffee-based, Signature, and Non-coffee filters. Show confirmed names and hot/iced availability. Preserve Mid-cup and Full-cup labels without inventing volumes. Use original illustrations and omit unverified recipes and tasting notes. Keep all drinks available when JavaScript is disabled.
5. A visit/contact section with the posted address, hours, phone number, directions, and Facebook/Messenger contact. Verify the recipient link; if a direct Messenger recipient cannot be confirmed, use the official Facebook page and describe that destination accurately.
6. A simple footer. Do not add fictional reviews, ratings, founding dates, sustainability claims, or operational promises.

## Sources and confirmed facts

- User-supplied menu photo: 29 drinks across three categories, plus four extras. The private source transcription retains the photo's prices for traceability, but public data must exclude them. No ingredient or allergen information was supplied.
- [Official Facebook page](https://www.facebook.com/people/After-Coffee-PH/100088184349261/), read on 27 October 2026: 630 Del Fierro St., Gagalangin, Tondo, Manila; Monday–Saturday, 3–11 PM; Sunday closed; 0949 623 8146.
- Authentic emblem and cover photo copied from that page and visually inspected. Source files are under `work/sources/` and must not be published as a directory.

## Technical choice

Use Astro, TypeScript, custom CSS, and small native browser scripts. Astro suits this content-focused site without requiring a full client-side application. Reuse the already installed Playwright runner for focused browser checks. Do not install a CMS, animation framework, or component library without a demonstrated need.

Use UI UX Pro Max for targeted guidance, Emil's design-engineering guidance for interaction details where useful, and Web Design Guidelines plus rendered inspection for review. Apply the shop's approved direction when skill defaults disagree. Keep motion subtle and respect reduced-motion preferences.

## Acceptance and handover

Verify the production build, all 29 drink records, category filters, keyboard navigation, mobile navigation, accurate serving options, working contact/directions destinations, and the absence of public prices. Inspect desktop and narrow-phone renders, contrast, focus visibility, and overflow. Produce a local preview, source code, and short run instructions. Do not publish publicly or report staff editing as implemented.

Status: approved by the user on 27 October 2026. Build the local preview; no public deployment.
