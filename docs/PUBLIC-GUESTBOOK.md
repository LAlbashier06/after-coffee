# Public guestbook

The guestbook saves each submission on the server. Every visitor reads the same notes. Names and locations are optional; a blank name appears as Anonymous. There are no seeded testimonials.

## Local review

Run `npm run build`, then `npm run preview -- --port 4322`.

The preview serves both the built site and `/api/guestbook`. Notes are saved as individual files under `work/guestbook-preview`, so separate local browser sessions see the same entries. The interface identifies this as a local preview. Preview notes are excluded from deployment.

## Netlify deployment

Deploy the source project with Netlify Functions enabled. The root `netlify.toml` specifies the build command, `dist` output, and `netlify/functions` directory. A Git-connected Netlify build or a source-project deploy through Netlify CLI can deploy the function. A static drag-and-drop ZIP does not include a running server function.

The production function uses the site-wide Netlify Blobs store `after-coffee-guestbook`. Netlify supplies the function's storage context; no storage token is placed in frontend code. Notes are stored separately under `notes/`, preserving existing entries during new submissions and redeployments. The homepage shows four recent notes. The separate /guest-notes/ page displays 12 per page, with cursor pagination through all stored notes. Entries are not discarded when the board grows.

The endpoint accepts GET and validated JSON POST requests. It rejects cross-origin writes, malformed input, oversized submissions, and honeypot entries. Its Netlify rate limit is 20 requests per minute per IP and domain. Only the shop's Netlify account can manage the underlying store; public editing and deletion endpoints are not provided. A moderation dashboard has not been added.

The server code is ready for deployment, but no production function or production storage write has been verified in this workspace. Check posting from two separate browser sessions on the deployed site before announcing the public guestbook.
