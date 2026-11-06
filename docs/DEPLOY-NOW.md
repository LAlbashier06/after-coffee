# Deploy After Coffee with loading optimizations

This package keeps the existing website, public guestbook, phone, Gmail and social links. The private inquiry form and its confirmation page have been removed. No Netlify Forms setup is needed.

1. Extract the release ZIP.
2. Double-click `DEPLOY.cmd`. Node.js 22.12 or newer and internet access are required.
3. Sign in to the Netlify account that owns **aftercoffeeph** if prompted.
4. The script uploads the prebuilt `dist` website and the existing guestbook function to **aftercoffeeph**, then checks the homepage, contact links and guestbook endpoint.
5. After deploying, confirm one genuine guest note appears in a second browser. The verification script creates no sample notes.

Use the included script so the shared guestbook function is deployed too. Uploading only `dist` does not include that backend. Existing genuine notes in Netlify Blobs are preserved. Local preview notes, sample data, credentials and node_modules are excluded from this ZIP.

## Loading improvements retained

- The same three Newsreader and DM Sans font faces are compressed to WOFF2: 101,080 bytes instead of 277,644 bytes, about 64% smaller. Original font files and licenses are preserved.
- The original first café photo is preloaded.
- Versioned script, style and font assets have long-lived cache rules. Photos revalidate after one hour. Guestbook data remains uncached.
- Homepage guest notes load as the board approaches the viewport. The separate guestbook page loads immediately.
- Existing photos, illustrations, animations, menu data and contact links are preserved.

The local preview does not emulate Netlify CDN cache headers. Production delivery and storage writes need verification after manual deployment. Physical phones and Safari have not been tested; mobile checks use Edge touch emulation.
