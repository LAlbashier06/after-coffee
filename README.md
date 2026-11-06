# After Coffee

For an editable GitHub checkout: run `npm ci`, then `npm run build`, then `npm run preview -- --port 4322`. Build before running `DEPLOY.cmd`; generated `dist` files are excluded from Git. The downloadable deployment ZIP includes that prebuilt folder.

Current deployment: see [DEPLOY-NOW.md](docs/DEPLOY-NOW.md) for the existing site and public guestbook with loading optimizations. The private inquiry form has been removed. Extract the release ZIP and run `DEPLOY.cmd` to include the guestbook function.

A local website preview for After Coffee PH: the original 29 drinks and four Viet-Coffee entries, category filters, custom SVG illustrations, directions, hours, and contact links. Prices in Philippine pesos come from the supplied menu photos. The original drink cards show only the selected temperature's prices: Hot shows one price labeled “Hot (1 size only)”; Iced shows “Mid-cup · 12 oz” and “Full-cup · 16 oz” prices. Viet-Coffee uses the same cup-name and size labels for its listed sizes. Prices are unchanged; hot sizes are not inferred. Only the Hot/Iced buttons change the illustration and visible prices. Switching the illustration vessel preserves the temperature and price selection. Without JavaScript, all available serving prices remain readable.

The categories end with Non-coffee, Viet-Coffee, then Pasta. Pasta invites visitors to stop by or contact the shop for today’s pastry and pasta availability. It links to the real Facebook page and the on-page visit information, with Truffle Pasta and Lasagna illustrated from the supplied photos. Truffle Pasta uses the user-supplied Garlic bread + Bacon + Mushroom + Truffle sauce + Pasta + Parmesan cheese list. Lasagna uses a generated Pasta + Cheese + Lasagna sauce + Parsley draft. Neither dish has an invented price; Lasagna has no inferred meat ingredient. While Pasta is selected, drink search, vessel controls, and drink-specific notes are hidden. Returning to a drink category restores those controls and preserves the search text; signature links reset the menu and search as before.

On a device with a fine mouse pointer and hover support, individual drawn ingredients respond to hover: coffee surfaces, foam, ice, swirls, toppings, mushrooms, bread, sauce, cheese, and pasta. Only the pointed-at part moves; the vessel, plate, composition text, temperature, and prices stay unchanged. The effect is a 220 ms lift, tilt, and scale transition with a light edge. The hit area stays fixed so the artwork responds smoothly as the pointer moves. Dragging across the artwork with the mouse pressed does not toggle the composition panel. Ingredient motion is disabled for reduced motion and touch. Shared SVG drawings are expanded into live ingredient groups for reliable hit testing, retaining their existing geometry and transforms. Clicking or tapping an illustration opens or closes its composition instantly. All cards retain accessible disclosure buttons. Without JavaScript, composition details remain visible and image buttons stay disabled.

The newly supplied composition menus establish ingredient lists for 27 of the original drinks. The user supplied Vanilla Latte (Espresso + Milk + Vanilla syrup) and Bis-Coffee (Espresso + Milk + Biscoff + Sweet foam + Crumbs), completing the original 29 composition lists. Broad source wording such as “Nutty syrup,” “Condense,” “After special ingredients,” “Nata,” and Hojicha's “Roasted matcha” is retained rather than expanded into an unverified recipe. These lists are menu descriptions, not complete allergen or preparation specifications. The new image also shows Macadamia Latte and Affogato Al After and a different Salted Caramel hot price; the user explicitly chose to keep the existing lineup and prices, so those changes are not applied.

Viet-Coffee lists CaPhe Sua Da (12 oz ₱110 / 16 oz ₱120), Salty Coffee (12 oz ₱130 / 16 oz ₱140), Classic Egg Coffee (12 oz ₱130), and Grilled Egg Coffee (12 oz ₱140). Full compositions and hot/iced availability are not stated in the original reference; the user subsequently confirmed Hot for both egg coffees. At the user’s request, Viet-Coffee has generated composition drafts in the same plus-separated format as the original menu. Drink panels display “In your cup,” and food panels display “In your dish.” These drafts are not verified After Coffee recipes. CaPhe Sua Da suggests Vietnamese coffee + Condensed milk + Ice; Salty Coffee lists Vietnamese coffee + Vietnamese chili oil + Salted cream + Ice; Classic Egg Coffee lists Vietnamese coffee + Egg foam + Condensed milk + Chocolate powder; Grilled Egg Coffee suggests Vietnamese coffee + Grilled egg foam + Condensed milk. Traditional drink patterns were checked against [Vietnam Tourism](https://vietnam.travel/things-to-do/taste-vietnam-story-behind-its-beloved-coffee-culture/) and its [egg-coffee guide](https://vietnam.travel/things-to-do/vietnam%E2%80%99s-coffee-culture-brews-global-buzz/), which do not confirm this shop’s recipes. The supplied photos guide four distinct SVG illustrations: amber iced CaPhe Sua Da, Salty Coffee with an uneven white base, Classic Egg Coffee with pale golden foam, and Grilled Egg Coffee with a dark toasted surface. They depict appearance, not verified full recipes. The two egg coffees now have user-confirmed hot availability: Classic Egg Coffee Hot ₱130 and Grilled Egg Coffee Hot ₱140. Their listed 12 oz iced sizes remain unchanged; no 16 oz egg option was invented. Hot and iced cup drawings use the existing vessel controls. Both temperatures retain the photo-based golden or toasted top. Hot ceramic mugs and open branded paper cups adapt the earlier cup references and are illustrative. No hot availability is added for the other two Viet drinks. All four entries participate in the existing name search and drink count.

The menu search works together with the category filters and ignores case, spaces, and punctuation. Clear the search or reset both controls when there are no matches. The original 19 drinks plus two Viet egg coffees listed with hot availability have Iced/Hot buttons. A 220 ms CSS crossfade uses opacity and transform, reverses from its current position on repeated clicks, and switches instantly for keyboard and reduced-motion use. Selecting Hot changes the artwork to a ceramic dine-in mug or an open paper takeaway cup with its lid beside it; iced-only drinks keep their original presentation. A drink's temperature choice also updates its signature and hero illustrations for the current page session.

The site uses one warm neighborhood-café theme: buttercream, terracotta, soft shapes, and a framed shop photograph. The theme comparison bar and quiet-studio variant have been removed.

Click the illustrated cup in the hero to cycle through the original 29 drink illustrations. The four separate Viet-Coffee illustrations are excluded from this cup picker. The picker shows one cup at a time, with a brief transition and no autoplay. Keyboard selection updates immediately; reduced-motion preferences disable movement. The original italic headline treatment is restored, with distinct supporting copy and a larger authentic emblem in the visit section.

Other motion is limited to short CSS entrances, hover feedback, and dialog transitions. The scroll-driven drink sequence, photo parallax, and JavaScript scroll reveals remain removed. New café photography is deferred until the user supplies it.

The header’s shaded “Who we are” link sits beside the brand and opens `/who-we-are/`, a buttercream “Coming soon…” page with a return link and `noindex` metadata. No café history is invented. Change that link when the user supplies the final destination.

## Run locally

Requires Node.js 22.12 or newer and npm.

```powershell
npm ci
$env:ASTRO_TELEMETRY_DISABLED='1'
npm run dev -- --port 4322
```

Open http://127.0.0.1:4322. To review the production build instead:

```powershell
npm run build
npm run preview -- --port 4322
```

Stop a running server with Ctrl+C before starting another on the same port. The preview is bound to this computer. Nothing has been deployed.

## Edit

- `src/data/menu.ts`: drink names, categories, source-backed compositions, availability, and photographed prices.
- `src/components/DrinkArt.astro`: original drink artwork and name-inspired motifs.
- `src/components/VietDrinkArt.astro`: four photo-referenced Viet-Coffee illustrations and egg-coffee hot/take-out variants.
- `src/components/PastaArt.astro`: Truffle Pasta and Lasagna SVG illustrations.
- `src/components/DrinkComposition.astro`: shared food and drink composition panels.
- `src/pages/who-we-are.astro`: Coming soon destination for the header link.
- `src/components/HeroDrinkPicker.astro`: click-driven preview of the existing menu illustrations.
- `src/components/VisitDialog.tsx`: visit information using the generated shadcn components under `src/components/ui/`.
- `src/pages/index.astro`: page content, shop details, and browser interactions.
- `src/styles/global.css`: layout, colors, responsive rules, and typography.
- `src/styles/ui.css`: Tailwind and shadcn styling; Astro hydrates only the React visit dialog.
- `public/images/`: the shop’s actual emblem and Facebook cover photo.

Staff editing remains deferred. This version has no CMS, ordering system, payment processing, tracking, or customer accounts.

## Checks

```powershell
npm test
npm run build
npm run test:browser
```

Browser checks use an installed Microsoft Edge. They test the production build at port 4322 and can reuse a running preview. Screenshots are saved under `work/qa/`.

## Sources and artwork

Drink names, serving options, and prices come from the supplied menu photograph. Current prices and availability still need confirmation with the shop. The address, posted hours, phone, emblem, and wall photograph were checked against the [official Facebook page](https://www.facebook.com/people/After-Coffee-PH/100088184349261/) on 27 October 2026. The contact button opens that page; a direct Messenger recipient was not confirmed.

The supplied photos establish the shop’s dine-in glasses, white ceramic hot mug, branded paper hot cup, and clear branded iced cups. User-identified photos guide the visible layers and toppings of Kafe Ichigo, Morning Crunch Latte, Bis-Coffee, Cirro Cloud Americano, Chocolat, Purple Purr, Midnight Butterfly Pea Tea Ade, and Choco-Ichigo. Burnt Creme Latte also references the earlier labeled photo. Iced artwork adapts those appearances between the shop’s glasses and branded cups. The hot latte drawing references the supplied latte photo. At the user's request, other hot illustrations adapt each drink's existing colors, motifs, and toppings: these hot presentations are artistic interpretations, not verified serving photos or recipes. The paper hot cup is shown open so those differences remain visible. Artwork does not establish ingredients or guarantee an exact serving appearance.

The vector artwork and page composition were created for this project. No claim of worldwide uniqueness is made. The shop retains its existing brand assets. Newsreader and DM Sans are self-hosted under the bundled SIL Open Font Licenses in `public/fonts/`.

The additional Pink Latte, Pan de Latte, and Sea Salt Latte photos supplied on 28 October 2026 guide their red marbling, powder-dusted cream, and thick foam with pale streaks respectively. Foam illustrations use a shaded raised cap, uneven front edge, highlights, and small bubble rings rather than a flat white fill. Each of the other drinks has its own color study and abstract layering or marbling; these remain illustrations, not verified recipes. The same artwork is reused in the menu, signatures, and hero to keep appearances consistent.

Further user corrections establish Ichigo Matcha as pink foam above green matcha and a milk-colored base, and Bubblegum Latte as pink above pale blue with a narrow dark pink base. Supplied photos guide the orange Little Mary Burst Tea with passion-fruit seeds near the bottom, Golden Dust Tea with pale nata de coco pieces and gold flecks near the bottom, and After Con Leche with a milky body and coffee-colored base. The menu names retain the supplied menu spelling; the photos do not establish full recipes.

The design-skill comparison pages were retired at the user's request. Their source, fonts, tests, and notes are archived under `work/comparison/retired-*`, outside the public build. The main prototype at `/` remains the active website; installed design skills were not removed.

Private reference images and the original menu transcription are under `work/`, which is ignored by Git and excluded from the static build. Deploy only `dist/` after approval; do not publish the project directory or private references.

Menu illustration backgrounds distinguish coffee-based (oat), Signature (peach), non-coffee (sage), and Viet-coffee (gold). Display labels follow the requested capitalization; category IDs and existing deep links remain unchanged.
