# designoutlaw.com

Plain HTML, CSS and JavaScript. There is no build step: the files here are the
website, exactly as published.

```
index.html              Home page
travelcover/index.html  One folder per case study, so the address is /travelcover/
404.html                "Page not found"
styles/site.css         All styles
scripts/site.js         All behavior (menu, scrolling, accordion, contact form)
images/  fonts/
```

## Viewing it

Double-click `index.html`. To see it exactly as a web server delivers it:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Editing

Edit the files and refresh the browser. The nav and footer are repeated
in every HTML file, so a change to either goes in all of them.

**Adding a case study**

1. Copy an existing case study folder and rename it. The folder name
   becomes the web address.
2. Update the page's text and images, plus the title, description and address in
   its `<head>`.
3. Add its card to the Work section of `index.html`.

**Replacing an image:** keep the same filename. Uploading doesn't remove old files
from the server, so an image that is renamed or removed here stays public there.

**Colors:** all set at the top of `site.css`. The `-ink`, `-light` and `-deep`
versions exist so text stays readable (WCAG AA). Use those for text and the originals
for fills and lines.

## Publishing

Upload everything except `README.md`, `.gitignore` and `.git` to the designoutlaw.com
root on Bluehost. Never upload `.git`: it would make the project's full history public.

That server folder is shared with many unrelated files, including old photo galleries
in `images/`. Add to it and overwrite files of the same name, but never delete or
replace whole folders there.

## Contact form

The form posts to a Google Apps Script, which saves each message to a Google Sheet and
emails it. The script lives in Google Apps Script. If it is ever redeployed at a new
address, update the form's `action` in `index.html`.

## Design files

- [Portfolio-V2](https://www.figma.com/design/OnysPJ38D0DQLuFjBBD9CR/Portfolio-V2): redesign draft, desktop home page only
- [Portfolio](https://www.figma.com/design/4LJYUONqHSulNvqshzZPa5/Portfolio): the original design

Fonts (Poppins, Gelasio, Yesteryear) are under the SIL Open Font License 1.1.
