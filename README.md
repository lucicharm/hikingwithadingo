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

For a sharp enlarged view, use photos at least 1600 pixels wide when possible; the site generates versions up to 1600 pixels wide and does not add detail to smaller images. JPG is a good choice for photographs. Keep the original composition for the enlarged view: gallery thumbnails are center-cropped to 4:3, and trip cover photos to 3:2, so keep important subjects away from the edges. Describe each photo in its alt text and add a useful caption.

Select a photo card to enlarge it. In the viewer, use the previous and next buttons or the left and right arrow keys to browse; Escape closes it. Photos remain visible when JavaScript is unavailable.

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

Messages are sent through [Formspree](https://formspree.io/). To set up the blog's separate form:

1. In your Formspree dashboard, create a new form and set its target email to `garmel765@gmail.com`. Verify the address if prompted.
2. Copy the form endpoint from its Integration tab and paste it into `contact.endpoint` in `src/_data/site.js` (for example, `https://formspree.io/f/your-form-id`).
3. Commit and push the change, then send a test message from the published site and confirm it arrives.

Until an endpoint is configured, the contact page offers an email link instead of the form. Successful submissions redirect to the custom `/thanks/` page. Formspree handles spam filtering and may display a CAPTCHA.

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