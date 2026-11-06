# After Coffee deployment draft

Prepared 4 November 2026. This is a plan. The website has not been published.

## Recommended first release

Keep the existing Astro website and publish it as a static site on Netlify, with its source in a private GitHub repository. The current build already produces `dist/`. Git-based deployment lets us continue editing the website after launch and publish reviewed updates without replacing the website's address. Astro documents this setup with `npm run build` and `dist` as the publish directory. [Astro deployment guide](https://docs.astro.build/en/guides/deploy/netlify/)

The first public version can include the menu, compositions, serving prices, illustrated vessels, pasta availability, directions, contact links, and the Who we are coming-soon page. The shop story, accessories, FAQs, and separate team and café galleries can follow when their content is supplied.

Going live does not add a staff editing dashboard. For now, we edit the project files, review the result, and deploy the update. The staff editor remains a separate later task.

## Before publishing

1. Review the mobile audit and finish a short check on a real Android phone and an iPhone, including Safari. Browser emulation cannot establish actual phone performance, keyboard behavior, or in-app social-browser behavior.
2. Have the shop confirm the displayed hours, location, phone number, serving sizes, prices, and compositions. The Viet-Coffee recipes and the original Lasagna composition began as generated drafts; subsequent user corrections do not verify every ingredient. Pasta prices remain unlisted.
3. Confirm the initial website address, the account that will own the hosting project, and whether a custom domain is wanted now or later. Check the selected hosting plan's current usage limits before creating the project.
4. Save the current source in a private repository. Stage only the website source, public assets, project configuration, lockfile, tests, and intended documentation. Exclude local tool settings, `.freebuff`, `work`, `outputs`, dependencies, test artifacts, and environment files.

## Deployment sequence

1. Run `npm ci`, `npm test`, `npm run build`, and the browser checks against the production build. Inspect both `/` and `/who-we-are/`.
2. Connect the repository to Netlify using the intended owner account. Configure the build command as `npm run build` and the publish directory as `dist`. Select a supported Node version satisfying the installed Astro 7.4.2 requirement, `>=22.23.4`. This project's static output does not need a server or a database.
3. Review the built site using the host's deployment preview before promoting the release. A URL alone is not proof that a preview is access-restricted; configure protection if access must be private.
4. When publication is authorized, publish the approved version to the chosen address. If a custom domain is used, configure its DNS and verify HTTPS before sharing it.
5. On the deployed URL, check menu filters, search, compositions, Hot/Iced transitions and prices, vessel changes, the coming-soon page, phone and directions links, and all three social destinations. Check refreshed deep links and mobile text fit. Verify the link preview in Messenger once public metadata and a sharing image are finalized.

Netlify can build and deploy updates when changes reach the connected Git branch. Its deployment settings determine which branch publishes publicly. [Netlify deployment documentation](https://docs.netlify.com/deploy/create-deploys/)

## Later edits and recovery

Make each change on a working branch, inspect its deployment preview, and run the relevant checks before merging into the production branch. A production-branch push may publish automatically, so review comes before that push.

Retain the last approved source revision and deployment. If a release breaks a visitor flow, restore the last approved deployment or revert the source change and redeploy. Recheck the affected flow on the live URL.

Next content work remains the shop story, confirmed accessory images and prices, approved FAQ answers, and the two independent photo galleries. Staff editing can be connected after the editor and shop account are agreed.
