VEXEL — CREATIVE PORTFOLIO 2026
================================

Files, in order:

  01-index.html          The site. Open this.
  02-styles.css          All styling (design tokens at the top).
  03-main.js             Interactions: filters, case-study drawer, form, motion.
  04-vexel-signature.png The orange "Adam Amr" signature, cut out of your cover image.
  05-vexel-cover.jpg     Your cover image, used on the About section and as the social share image.
  06-README.txt          This file.


HOW TO RUN
----------
Double-click 01-index.html. No build step, no install, no server needed.

The only thing it fetches from the internet is the three Google Fonts
(Space Grotesk, Inter, JetBrains Mono). Offline, it falls back to
Helvetica / system sans, so it still works — it just stops looking like
itself. To go fully offline, download the font files and swap the
<link> in the <head> for local @font-face rules in 02-styles.css.


WHAT TO EDIT
------------
Colours, spacing and type     →  the :root block at the top of 02-styles.css
Projects / case studies       →  01-index.html: each card in .grid has a
                                 matching <template id="cs-..."> at the bottom
                                 of the file. Card text and template text are
                                 separate, so edit both.
Signature image               →  04-vexel-signature.png (any PNG with
                                 transparency sits in the same place)
Nav links                     →  the <nav> and .mobile-menu blocks


TWO THINGS THAT ARE PLACEHOLDERS
--------------------------------
1. SOCIAL LINKS. The footer links (Instagram, Behance, LinkedIn, GitHub, X)
   point at "#" because the handles weren't supplied. Add the real URLs in
   01-index.html and the click-guard at the bottom of 03-main.js stops
   applying to them.

2. THE CONTACT FORM has no backend. It validates for real (required fields,
   email format, minimum message length) and shows a confirmation, but the
   message is not delivered anywhere yet. To make it live, either:
     - point the <form> at a form service (add action="https://..." and
       method="POST", then remove the e.preventDefault() in 03-main.js), or
     - POST the fields to your own endpoint inside the submit handler.
   Until then, treat the form as a visual demo only.


NOTES
-----
- The hero wordmark is live text (Space Grotesk), auto-fitted to the width
  of the container at every screen size by 03-main.js. The signature is the
  real one, cut from your cover image and laid over the type, so the hero
  stays sharp at any resolution instead of being a stretched JPEG.
- Motion respects the operating system's "reduce motion" setting.
- No analytics, no trackers, no cookies, no external requests besides fonts.
