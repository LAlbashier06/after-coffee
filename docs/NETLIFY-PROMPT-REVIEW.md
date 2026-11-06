# Netlify prompts for After Coffee

Reviewed the six supplied official prompt templates on 6 November 2026. These are instructions for a coding agent, not visual themes. This review does not run Agent Runners or deploy changes.

1. [Speed up your site](https://docs.netlify.com/prompt-templates/netlify/speed-up-your-site): high priority. Measure image loading, fonts, caching and animation cost first. The site already has optimized local photos; use Image CDN only where it improves measured loading. Apply immutable caching only to versioned assets, and keep guestbook responses uncached.
2. [Fix accessibility issues](https://docs.netlify.com/prompt-templates/netlify/fix-accessibility-issues): high priority. Check keyboard access, dialog focus, form errors, contrast, heading order and reduced motion. Preserve the existing layout and custom illustrations. An automated audit is useful but does not certify full accessibility.
3. [Store data without a database](https://docs.netlify.com/prompt-templates/netlify/store-data-without-a-database): directly fits shared guest notes. The current project already has a Netlify Function using Netlify Blobs. Deploy the function together with the site. Keep public access limited to validated creation and reading; do not copy the template's public edit/delete controls without staff authentication.
4. [Add an image gallery](https://docs.netlify.com/prompt-templates/netlify/add-an-image-gallery): improve the galleries already present instead of creating duplicates. Keep the supplied café, coffee-box, cart and event photos, image order, zoom viewer, arrows and touch controls. Remove the template's request for random placeholder photos before using it.
5. [Add a blog](https://docs.netlify.com/prompt-templates/netlify/add-a-blog): defer until staff have real announcements or stories to publish. The template creates file-based posts and draft previews, not a staff editing dashboard. Do not generate fictional café history, events or sample posts for publication.
6. [Add a contact form](https://docs.netlify.com/prompt-templates/netlify/add-a-contact-form): useful later for cart bookings, events and collaborations. Netlify Forms collects private inquiries in the dashboard; it is separate from the public guestbook. Keep phone, Gmail and social links available. Check form detection and notification setup after deploying any future form.

Recommended order: verify shared guestbook deployment, then performance and accessibility; refine the existing gallery if measurements show a need. Add a private inquiry form when staff want one. A blog can wait.

## Common instruction to append before using a template

Preserve the current After Coffee design, custom SVG illustrations, photos, navigation, prices and interactions. Reuse existing components. Do not invent content or add sample testimonials. Change only the requested feature, test desktop and touch layouts, and report what was actually verified. Prepare a reviewable local result before changing production.

## Deployment distinction

The [Netlify CLI deploy command](https://cli.netlify.com/commands/deploy/) uploads static files and functions together. [Netlify Functions documentation](https://docs.netlify.com/build/functions/get-started/) supports Git builds, CLI or API deployment. Uploading only this project's built `dist` folder does not supply the guestbook function source.
