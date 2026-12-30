# Dastus Hair and Beauty Saloon

A responsive salon website powered by Node.js with no external runtime dependencies. The site uses the supplied photos and logo, modular browser scripts, perspective based animation, a scroll reactive rolling tape scene, a filterable gallery, and a WhatsApp booking form.

## Run

```sh
npm start
```

Open `http://localhost:3000`. Set `PORT` to change the port. Run `npm run dev` for automatic server restarts.

## WhatsApp booking

The booking form opens a prefilled WhatsApp chat to `+91 78209 02161`. The visitor must tap **Send** in WhatsApp; opening the chat does not send the message automatically or confirm an appointment. The number lives in `public/scripts/whatsapp.js`. This click-to-chat approach does not use the paid WhatsApp Business Platform API.

## Customer reviews

Visitors can submit a service rating and review in the customer reviews section. Reviews are stored in `server/data/reviews.json` and shared with site visitors; the displayed average includes the submitted reviews and the feedback already shared with the salon. Keep this file and its directory writable by the Node.js process, and use persistent disk storage when deploying so reviews survive restarts.

## Search visibility

The page includes descriptive metadata and BeautySalon structured data. When the public domain is ready, set `SITE_URL` to its full origin, for example `https://your-domain.example`, before starting the server. This adds a canonical URL, social image URL, `robots.txt`, and `sitemap.xml`. Publish the site at that URL, then verify it in Google Search Console and request indexing. Metadata and a sitemap help discovery but cannot guarantee a search ranking or indexing. A domain and public hosting are required before people can find the site by name on search engines.

## Content and images

Content, services, and gallery entries live in `public/scripts/content.js`. Images stay in `photos/`; the site only references selected supplied photos. The original image files have not been modified. Brand graphics with small corner marks are excluded from full image displays. The logo is framed to show its central monogram without its marked corner.

## Structure

- `server/`: static file server and search metadata routes
- `public/scripts/`: page content, UI, motion, gallery, WhatsApp, and form modules
- `public/styles/`: foundation, layout, components, and tape scene styles
- `photos/`: supplied image assets
