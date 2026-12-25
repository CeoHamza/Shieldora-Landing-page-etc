# shieldora.app

The public website for Shieldora, an iPhone app for Australian families that filters adult websites on a child's iPhone and tells the parent when protection stops working.

This repo is published as-is through GitHub Pages, so anything committed here can be downloaded from the live site. Don't commit drafts, internal docs, keys or anything private.

## What's here

- `index.html` – the home page, with the waitlist form
- `privacy.html`, `terms.html` – the current draft privacy policy and terms
- `support.html` – the problem report form
- `email-confirmed.html` – where the sign-up confirmation link lands
- `limits/`, `screentime/` – explainer pages
- `screens/`, `logos/` – images used by the pages
- `fonts/` – the fonts, served from this site. Don't load fonts, scripts or images from another company's servers: the privacy policy says we don't
- `_design/` – scripts that build the brand images (not published, Jekyll skips folders starting with `_`)

The waitlist and problem report forms post to the Shieldora server, which only accepts them from shieldora.app.

## What Shieldora does and doesn't do

Keep the site honest. Shieldora filters web content (mainly in Safari) and alerts the parent when protection looks like it has stopped. It doesn't read messages, doesn't see what happens inside other apps, and no filter catches everything. The privacy policy has the full list.

## Local preview

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to http://localhost:8000.
