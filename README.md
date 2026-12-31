# Hiking with a Dingo

Travel blog built with [Eleventy](https://www.11ty.dev/) and hosted on GitHub Pages.

## Preview on your computer

```sh
npm install      # first time only
npm start        # then open http://localhost:8080
```

Press Control-C to stop. The preview refreshes when you save a file.

## Add a trip

1. Copy `trip-template.md` to `src/trips/YYYY-MM-DD-short-name.md`.
2. Put the photos in `src/assets/photos/short-name/`.
3. Fill in the details and write your story.

The home page, map, search and state/region links update themselves. The short name becomes the page address, so give each trip a different one.

Photos are resized for the web automatically, and location data is removed from the published copies. The **original files in this public repo keep it**, so remove location data before committing if that matters. iPhone HEIC files must be exported as JPG first.

Put videos on YouTube when you can. GitHub rejects files over 100 MB, and a published site is limited to 1 GB.

## Change other things

| To change | Edit |
|---|---|
| Colors and fonts | the `:root` block in `src/assets/css/style.css` |
| Site name, tagline, mascot, contact address, map | `src/_data/site.js` |
| Mascot art | replace `src/assets/images/mascot.png` (square, transparent background, about 600 × 600) |
| Home banner art | `src/assets/images/hero.svg` |
| About page | `src/about.njk` |
| Menu (to add a category, create its page and add a line) | `src/_data/nav.json` |

## Publish

1. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Commit and push to `main`.

## Contact form

Messages are sent through [FormSubmit](https://formsubmit.co/). After publishing, send one test message and click the activation link FormSubmit emails you. To keep your address out of the page source, replace it in `src/_data/site.js` with the random alias from that email. Spam protection is a hidden field only, with no CAPTCHA.

## Accessibility (WCAG 2.2 AA)

```sh
npx playwright install chromium   # first time only
npm run build && npm run check:a11y
```

Automated checks catch only some problems. For new content, also:

- Describe every photo in `alt`.
- Give every video accurate captions, and describe important visuals in the transcript. Videos where the visuals carry information not heard in the sound also need audio description.
- Start subheadings in trip stories with `##`.
- Try the page with only the keyboard, and zoomed to 200% and 400%.
- Try it with VoiceOver (Command-F5).