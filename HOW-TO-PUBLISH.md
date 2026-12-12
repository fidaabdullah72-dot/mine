# AI video portfolio

A static site: `index.html`, `js/` (GSAP, ScrollTrigger, Lenis bundled locally, plus site.js), `posters/` and `vercel.json`. No build step, no framework.
Videos stream from Google Drive, so keep the Drive folder shared as "Anyone with the link can view".

## 1. Put in your details
Open `build.py`, edit the `SITE` block at the top (name, email, WhatsApp, Instagram, booking link),
then run `python3 build.py`. (Or edit `index.html` directly: search for "Your Name" and "yourdomain".)

## 2a. Deploy on Vercel (recommended)
Option A, from your Mac's Terminal:
    cd ~/Movies/AI-Video-Portfolio
    npx vercel        # log in, accept the defaults
    npx vercel --prod # your live link
Option B, no Terminal: push this folder to a GitHub repo, then on vercel.com click
Add New > Project > Import that repo > Framework preset "Other" > Deploy.

## 2b. Deploy on Render
Push the folder to GitHub, then on render.com: New > Static Site > pick the repo.
Build command: leave empty. Publish directory: `.`  Then Create Static Site.

## Custom domain
Both Vercel and Render let you add your own domain under the project's Domains settings.
