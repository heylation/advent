# December Album

A local photo advent calendar for **December 1-24, 2026**. Each date unlocks at midnight in the device's local timezone. Earlier dates remain available, including after December 24. If left open on the latest date, the page advances when the next date unlocks.

## Run

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The page automatically reads the project's `images` folder; no folder picker is needed.

## Your Images

Put images directly inside `images`, with one image per day:

```text
images/
  dec-01-2026.png
  dec-02-2026.png
  dec-03-2026.png
  ...
  dec-24-2026.png
```

Names such as `01.jpg`, `1.jpg`, and `2026-12-01.jpg` also work. JPEG, PNG, WebP, GIF, and AVIF are supported. Other filenames are ignored. Duplicate dates are rejected rather than silently choosing an image. The development server detects image additions and changes automatically. Rebuild with `npm run build` after changing images in a deployed production build.

The page only uses the project's `images` folder. Viewers cannot select a different folder or upload images, and saved browser albums are not used. The reload icon next to the folder name only refreshes the page; it never opens a folder picker. Keep images at the top level of `images`.

Future dates cannot be selected, paged to, or opened through the calendar. This is a personal calendar, **not a security boundary**: dates use the device clock, and images included in a production build can be found in its assets. Keeping future images secret from someone who controls the device would require a server that only supplies unlocked images.

## Image Titles

Edit `titles.txt` in the project root, with one date and title per line:

```text
Dec-01-2026: coffee time
```

The selected date is the main page heading, and the image's title appears above the photo. Dates without a title entry have a blank title, and locked dates do not show titles. Changes reload automatically in development; rebuild after editing titles for production.

The calendar year is set in `calendar.js`; this edition stays fixed to 2026 rather than unexpectedly relocking in January.

## Checks And Build

```sh
npm test
npm run build
npm run preview
```

## GitHub Pages

The deployment target is https://heylation.github.io/advent/. Enable GitHub Pages with GitHub Actions as its source in the repository settings. Push changes to `main` to run the tests and automatically deploy the updated website. This includes changes to images and `titles.txt`.

The deployment workflow sets Vite's base path from the GitHub Pages configuration so images and scripts load under the repository URL. Local development continues to use the root URL.

The decorative winter cover is from [Unsplash](https://images.unsplash.com/photo-1418985991508-e47386d96a71). It never substitutes for a daily photo. Interface fonts are served by Google Fonts, with local serif/sans-serif fallbacks. Your image files are never sent to Google Fonts or Unsplash.