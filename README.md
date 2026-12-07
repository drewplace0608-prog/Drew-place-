# AB Screening website

Single-page site for **AB Screening**: pool cage rescreening, screen repairs and lanai enclosures, serving Southwest Florida. Call or text 941-298-5950 for a free estimate.

- `index.html`: the whole page (inline CSS and a small inline script, no frameworks, no external JS).
- `assets/logo.svg`: gold logo (palm tree, roof, AB, SCREENING), all text converted to outlines.
- `assets/favicon.svg`, `assets/icon-*.svg`, `assets/apple-touch-icon.png`: icons.
- `assets/fonts/anton-latin-400.woff2`: self-hosted Anton display font (SIL OFL, see `assets/fonts/OFL.txt`).

The free estimate form needs no backend: on submit it opens a text message to 941-298-5950 with the customer's name, address/city, service and details filled in. A call button is always shown as the fallback.

To preview, open `index.html` in a browser or run `python3 -m http.server` in this folder.
