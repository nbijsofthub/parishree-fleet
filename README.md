# PariShree Fleet

The website uses the Next.js App Router with the existing JSON configuration and fleet data as its current data source.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` after the development server starts. For production, run `npm run build` and then `npm start`.

## Structure

```text
app/                 React routes, shared components, app styles, and API routes
src/config/          Central typed company, fleet, and booking configuration
src/lib/             Accessors for site configuration
```

Requests to the old `.html` URLs redirect to their React route equivalents. The retired static pages and browser modules have been removed. The active Next.js site uses `app/globals.css`.

Company details, fleet vehicles, booking options, and popular routes are maintained together in `src/config/site-config.ts` through the exported `siteConfig` object. Fleet categories share one vehicle catalog and generate the existing service-specific IDs. Previous `/data/*.json` URLs redirect to the corresponding read-only API routes.

## Data APIs

- `GET /api/company` reads the company profile from `siteConfig.company`.
- `GET /api/fleet?type=self-drive&vehicleType=all` reads the configured fleet and supports `airport`, `city`, `outstation`, `intercity`, `self-drive`, and `vision-plus` types.
- `POST /api/quotation` validates a quotation request, emails the configured admin recipients and customer, and optionally sends an admin WhatsApp notification.
- `POST /api/enquiry` validates a homepage vehicle or route enquiry, emails the configured admin recipients and customer, and optionally sends an admin WhatsApp notification.
- The company, fleet, and booking configuration is centralized in `src/config/site-config.ts`.
- Quotation and homepage enquiry submissions are sent to the configured admin recipients, with a confirmation email to the customer. Success is shown only after both emails are accepted by the SMTP server; optional WhatsApp admin delivery is best-effort and logged independently. Sign-in remains UI-only and does not send or store credentials.
- To connect a lightweight database later, replace the accessors in `src/lib/data-source.ts`; no database provider or booking-write endpoint is configured yet.

## Email setup

1. Copy `.env.example` to `.env.local` and set your SMTP host, port, username, and password. Keep `.env.local` private; it is ignored by Git.
2. In `src/config/site-config.ts`, update `company.email.sendFrom`, `company.email.sendToAdmin`, and the quotation and enquiry template subjects and bodies.
3. Restart the development server after changing environment variables.

Templates support `{{name}}`, `{{email}}`, `{{phone}}`, `{{pickup}}`, `{{drop}}`, `{{pickupDate}}`, `{{dropDate}}`, `{{travelDate}}`, `{{enquiryAbout}}`, `{{vehicleType}}`, `{{requirements}}`, `{{companyName}}`, and `{{replyTo}}`. Without valid SMTP settings or if either email fails, the form reports an error instead of showing a sent confirmation.

### WhatsApp Cloud API notifications

WhatsApp is an optional additional channel. It sends enquiry and quotation details to the business admin number only; customer confirmations continue by email. It uses Meta WhatsApp Business Cloud API approved templates for these business-initiated notifications.

Add these server-only settings to `.env.local` and Azure App Service Environment variables. Keep the access token in a secret store; never commit it or expose it to client-side code.

- `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_GRAPH_API_VERSION` from the Meta app.
- `WHATSAPP_TEMPLATE_LANGUAGE`, `WHATSAPP_ENQUIRY_TEMPLATE`, and `WHATSAPP_QUOTATION_TEMPLATE`, matching the approved template locale and names.
- Optionally `WHATSAPP_ADMIN_TO`, as one or more comma-separated international-format phone numbers. If omitted, notifications go to `company.companyMobileNo` (`+91 77981 55013`).

The approved enquiry template body must use these placeholders in order: `{{1}}` name, `{{2}}` email, `{{3}}` phone, `{{4}}` enquiry about, `{{5}}` pickup, `{{6}}` drop, `{{7}}` travel date, `{{8}}` return date. The quotation template order is: `{{1}}` name, `{{2}}` email, `{{3}}` phone, `{{4}}` pickup, `{{5}}` drop, `{{6}}` pickup date, `{{7}}` drop date, `{{8}}` vehicle type, `{{9}}` requirements. Missing settings leave email delivery working and log that WhatsApp was skipped; API/configuration failures are logged without exposing the access token.

## Azure App Service deployment

The GitHub Actions workflow in `.github/workflows/azure-app-service.yml` builds the Next.js standalone output and deploys it to a Linux Azure App Service on pushes to `main` or when manually triggered.

1. Create a Linux Web App using Node.js 26 LTS. Set its startup command to `node server.js`.
2. Before downloading the publish profile for a Linux Web App, set the `WEBSITE_WEBDEPLOY_USE_SCM` app setting to `true` and enable **SCM Basic Auth Publishing Credentials** under the Web App's **Configuration → General settings**. Then download the profile from the Web App's **Overview** page.
3. In GitHub repository **Settings → Secrets and variables → Actions**, add the `AZURE_WEBAPP_NAME` variable and the `AZURE_WEBAPP_PUBLISH_PROFILE` secret containing the full publish-profile file contents. The current workflow uses this long-lived credential; consider switching to OpenID Connect for stronger deployment security.
4. In Azure App Service **Settings → Environment variables**, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, and `SMTP_PASS`. Keep the SMTP password in Azure settings or reference it from Azure Key Vault; don't put it in the repository or GitHub workflow.
5. Configure the sender, admin recipients, and email templates in `src/config/site-config.ts`. The SMTP account must be allowed to send as the configured sender address.
6. To enable WhatsApp, add the `WHATSAPP_*` settings above in Azure App Service **Settings → Environment variables**. Save and restart the app. Check **Monitoring → Log stream** for WhatsApp delivery errors.

### Slow first load (cold start)

Page routes are rendered on the server for each request so Azure cannot keep serving stale prerendered pages after a deployment. Fleet and company content still comes from `src/config/site-config.ts`. Multi-second first loads can indicate the App Service worker had been unloaded and had to cold-start Node.js — this cannot be fixed in code alone, the Azure settings below must be checked:

1. **Upgrade off the Free/Shared tier if needed.** On F1 (Free) and D1 (Shared) App Services the app is unloaded after ~20 minutes of inactivity and **Always On cannot be enabled**. Change the App Service plan scale-up to **B1 (Basic) or higher**.
2. **Turn Always On on:** Web App → Configuration → General settings → **Always On = On**, so a worker stays loaded and ready.
3. **Run from the deployment package:** add the app setting `WEBSITE_RUN_FROM_PACKAGE = 1`. Azure then runs `server.js` directly from the deployed package instead of extracting it into `wwwroot` on every restart, which removes most of the cold-start disk work. (The filesystem becomes read-only; the site content is rebuilt on each deploy, so ISR cache writes are not required.)
4. **Startup command** must be `node server.js` (Configuration → General settings), not `npm start`.
5. The deploy workflow restarts the app and then warms it up (`Warm up Azure App Service` step) so the cold start after a deployment is paid by the pipeline, not by the first visitor. It does not keep an idle app loaded between deploys — that is what Always On (step 2) is for.

> **Deployment verification:** The workflow derives the warm-up URL from the App Service publish profile when `NEXT_PUBLIC_SITE_URL` is unset. It fails the run if the site does not return HTTP 200, rather than reporting a successful deployment with an unsuccessful warm-up.

Verify in Azure Portal → Web App → **Diagnose and solve problems → Availability → Cold Start** / App Service plan metrics (CPU quota throttling on F1/B1 also shows here).

SMTP settings are read at runtime, so adding them in Azure doesn't require exposing them to the GitHub build. Restart the Web App after changing its application settings.

### Google rating badge

The home hero shows stars, a rating, and review count when rating data is available. If no rating is configured, it still shows a link to Google reviews without displaying an invented score. Two ways to supply rating data — live values win over static ones:

1. **Static (no API key):** set `googleRating` (`rating`, `reviewCount`, `profileUrl`) in `src/config/site-config.ts` to the values shown on your Google Business Profile, then redeploy. Update manually when they change.
2. **Live (recommended):** in Google Cloud Console enable **Places API (New)** with a billing account, create a server-restricted API key, find your Place ID (Place ID Finder), and set `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACE_ID` in Azure Environment variables. The server fetches `rating,userRatingCount,googleMapsUri` once a day (`src/lib/google-rating.ts`) and falls back to the static values on any error. If the score is still missing, check **App Service → Monitoring → Log stream** for `[google-rating]` messages; they identify missing settings or an API request failure without logging the key.

## Search engine optimization

- The site generates `robots.txt`, `sitemap.xml`, and `llms.txt` from the current site configuration. The sitemap contains only public pages; the sign-in page is marked `noindex`.
- The website includes page-specific titles and descriptions, canonical URLs, Open Graph/Twitter previews, breadcrumbs, and JSON-LD for the business and public pages.
- The default canonical origin is the production Azure hostname. For stronger long-term branding, map a domain you own to the App Service, enable HTTPS, then add a GitHub Actions repository variable named `NEXT_PUBLIC_SITE_URL` with the full origin (for example, `https://www.example.com`). The workflow uses it when building the deployment.
- To connect Google Search Console, create a URL-prefix property for the canonical origin and choose HTML-tag verification. Add the token from the tag's `content` value as the GitHub Actions repository variable `GOOGLE_SITE_VERIFICATION`, then deploy. Once Google verifies the property, submit `https://<canonical-host>/sitemap.xml` in Search Console.
- `llms.txt` is an emerging format for providing site facts and links to AI crawlers; it is not a Google ranking signal. SEO changes improve crawlability and presentation but cannot guarantee a particular search ranking.
