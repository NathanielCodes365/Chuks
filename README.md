# kd-Academy Frontend - Performance Improvements

This repository contains a lightweight static frontend. I applied a set of progressive performance improvements and added build tooling to bundle and minify assets.

What I changed
- Preloaded fonts and made CSS non-blocking in `index.html`.
- Replaced many `<img>` tags with `<picture>` fallbacks and added `loading="lazy"` and `decoding="async"`.
- Deferred local scripts to avoid render-blocking.
- Added a basic Service Worker (`sw.js`) to precache core assets and speed up repeat loads.
- Added a minimal `esbuild` build script to bundle and minify JS into `dist/`.

Quick setup (Local machine)
1. Install Node.js (>=14) and npm.
2. In the project root, run:

```powershell
cd c:\Users\MENTOR\.vscode\online-platform
npm install
npm run build
```

This produces a `dist/` folder with bundled scripts and copied `style.css`.

Converting images to WebP (recommended)
- On Windows, use the `cwebp` tool (part of libwebp) or ImageMagick.
- Example using `cwebp`:

```powershell
cwebp "web-development-courses.jpg" -o "web-development-courses.webp"
cwebp "data science.jpeg" -o "data science.webp"
```

If you don't convert every image, the `<picture>` fallbacks will still work (it will use the original JPEG/PNG when WebP isn't available).

Recommended images to convert (homepage priority):
- pngtree-online-education-in-quarantine-a-3d-rendered-learning-concept-image_3603756.jpg
- web-development-courses.jpg
- data science.jpeg
- graphic design.jpeg
- digital marketing.jpeg
- pros-and-cons-scaled-2560x1280.jpeg
- mobile app.png

Bulk conversion examples (PowerShell):

```powershell
# Using cwebp (fast, high-quality):
Get-ChildItem -Path . -Include *.jpg,*.jpeg,*.png -Recurse | ForEach-Object {
	$in = $_.FullName
	$out = [System.IO.Path]::ChangeExtension($in, '.webp')
	& cwebp $in -q 80 -o $out
}

# Using ImageMagick (if installed):
Get-ChildItem -Path . -Include *.jpg,*.jpeg,*.png -Recurse | ForEach-Object {
	magick $_.FullName -quality 80 ([System.IO.Path]::ChangeExtension($_.FullName, '.webp'))
}
```

Running Lighthouse locally
- Open `index.html` in Chrome (serve over HTTP for service worker; a quick way is using a simple static server)

```powershell
npx http-server . -p 8080
# or: npx serve .

# then open http://localhost:8080 in Chrome and run Lighthouse (DevTools > Lighthouse)
```

Notes & next steps
- Consider inlining a small portion of critical CSS to improve First Contentful Paint (FCP).
- Add PostCSS and PurgeCSS to remove unused CSS and further reduce `style.css` size.
- Set up CI to run the build and a Lighthouse audit automatically.
