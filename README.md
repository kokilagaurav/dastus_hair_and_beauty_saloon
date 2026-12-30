# Dastus Hair and Beauty Saloon

A responsive salon website powered by Node.js with no external runtime dependencies. The site uses the supplied photos and logo, modular browser scripts, perspective based animation, a scroll reactive rolling tape scene, a filterable gallery, and a WhatsApp booking form.

## Run

```sh
npm start
```

Open `http://localhost:3000`. Set `PORT` to change the port. Run `npm run dev` for automatic server restarts.

## Deploy on Vercel

Import the GitHub repository with **Root Directory** `./` and **Framework Preset** `Other`. The checked-in `vercel.json` sets the build command to `npm run build` and the output directory to `dist`. Leave the dashboard overrides off, or set those same values. Keep **Install Command** at `npm install`. Do not use `npm run dev` as a build command.

The production build copies the site and its photos to `dist/`. Vercel serves those files statically and runs `api/reviews.js` as a serverless function. To enable visitor reviews, create a **private Vercel Blob store** in the Vercel project's Storage tab and connect it to the project, then redeploy. Vercel provides the Blob credentials to the function automatically. Until the store is connected, the existing owner-provided reviews still appear but the submission button is disabled.

Vercel's production domain automatically becomes the canonical site URL in the build. If you add a custom domain, set `SITE_URL` in the Vercel project's environment variables to its full origin, such as `https://example.com`, then redeploy. This updates canonical and social URLs, `robots.txt`, and `sitemap.xml`. The WhatsApp booking flow needs no server-side configuration.

## WhatsApp booking

The booking form opens a prefilled WhatsApp chat to `+91 78209 02161`. The visitor must tap **Send** in WhatsApp; opening the chat does not send the message automatically or confirm an appointment. The number lives in `public/scripts/whatsapp.js`. This click-to-chat approach does not use the paid WhatsApp Business Platform API.

## Customer reviews

Visitors can submit a service rating and review in the customer reviews section. The local Node server stores reviews in `server/data/reviews.json`. On Vercel, the API stores each review in a connected private Blob store so reviews survive deployments. The displayed average includes submitted reviews and the feedback already shared with the salon.

## Search visibility

The page includes the business name, Pune location, descriptive metadata, BeautySalon and WebSite structured data, a canonical URL, and a sitemap. Vercel uses its production domain automatically until `SITE_URL` is set to a custom domain. For the local Node server, set `SITE_URL` to the full public origin before starting it.

After publishing, verify the production URL in Google Search Console, submit `/sitemap.xml`, and request indexing of the home page. Claim or verify the Dastus Google Business Profile and keep its name, phone, address, website, services, and photos accurate. These steps help Google discover and understand the site but do not guarantee the top search result.

## Content and images

Content, services, and gallery entries live in `public/scripts/content.js`. Images stay in `photos/`; the site only references selected supplied photos. The original image files have not been modified. Brand graphics with small corner marks are excluded from full image displays. The logo is framed to show its central monogram without its marked corner.

## Structure

- `server/`: static file server and search metadata routes
- `public/scripts/`: page content, UI, motion, gallery, WhatsApp, and form modules
- `public/styles/`: foundation, layout, components, and tape scene styles
- `photos/`: supplied image assets
