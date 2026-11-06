# After Coffee mobile audit

Checked 4 November 2026 against the production build at `http://127.0.0.1:4323`.

## Result

The automated touch checks passed at 320, 360, 390, 430, and 768 pixels wide, plus 844 × 390 landscape. The checked pages had no horizontal overflow, clipped text, off-screen controls, small button failures, or JavaScript runtime errors. Screenshots of the menu, visit section, coming-soon page, and landscape dialog were visually reviewed.

## Corrections made

- Moved the rotated hero cup inside the mobile viewport.
- Raised the vessel selector's minimum button height to 44 pixels.
- Limited the visit dialog to the available viewport height and allowed internal scrolling in landscape.
- Kept Viet-Coffee liquid fixed inside its cup during hover. The iced takeaway egg foam and its topping now move as one ingredient, using a restrained scale effect.

## Interactions checked

Mobile navigation, all six category tabs, search and reset, composition disclosures, Hot/Iced state and prices, vessel changes, the visit dialog, the Who we are coming-soon page, and its return link passed.

Hot/Iced transitions were observed while tapping on touch-emulated devices at all five portrait widths. Reduced-motion mode removed the temperature transition. Mouse ingredient hover remains gated to a fine pointer with hover support. Touch users can tap to reveal compositions without a hover effect sticking to the illustration.

The full browser suite passed 25 tests. Five menu-data tests and the final production build also passed. The dedicated mobile audit was repeated against the final build after the viewport fixes.

## Evidence and reproduction

The audit script is `work/qa/mobile-audit.cjs`. Its detailed result is `work/qa/mobile-audit.json`; screenshots are saved beside it as `mobile-*-home.png`, `mobile-*-menu.png`, `mobile-*-drink.png`, `mobile-*-egg.png`, `mobile-*-dialog.png`, and `mobile-*-visit.png`.

With the production preview running on port 4323:

```powershell
$env:AUDIT_URL='http://127.0.0.1:4323'
node work/qa/mobile-audit.cjs
```

## Before launch

This was Edge/Chromium touch emulation, not a physical-device test. Actual Android Chrome, iPhone Safari, the on-screen keyboard, Messenger's in-app browser, and frame pacing on real phone hardware remain unchecked. External calls, directions, and social pages were not completed during this audit.

Nothing has been deployed. See [the deployment draft](DEPLOYMENT-PLAN.md) for the proposed launch and update process.
