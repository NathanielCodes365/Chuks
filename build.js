const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const outdir = path.join(__dirname, 'dist');
if (!fs.existsSync(outdir)) fs.mkdirSync(outdir);

const args = process.argv.slice(2);
const watch = args.includes('--watch');

esbuild.build({
  entryPoints: ['script.js', 'profile.js'],
  bundle: true,
  minify: true,
  sourcemap: false,
  outdir,
  platform: 'browser',
  target: ['chrome58', 'firefox57', 'safari11'],
  watch: watch ? {
    onRebuild(error, result) {
      if (error) console.error('Rebuild failed:', error);
      else console.log('Rebuild succeeded');
    }
  } : false
}).then(() => {
  // Copy CSS as-is for now (could be processed by PostCSS in future)
  const cssSrc = path.join(__dirname, 'style.css');
  const cssDest = path.join(outdir, 'style.css');
  fs.copyFileSync(cssSrc, cssDest);
  // Copy service worker to dist so SW registration works from the served folder
  const swSrc = path.join(__dirname, 'sw.js');
  const swDest = path.join(outdir, 'sw.js');
  if (fs.existsSync(swSrc)) fs.copyFileSync(swSrc, swDest);

  // Write a production index.html that references local assets in dist/
  const indexSrc = path.join(__dirname, 'index.html');
  const indexDest = path.join(outdir, 'index.html');
  if (fs.existsSync(indexSrc)) {
    let indexHtml = fs.readFileSync(indexSrc, 'utf8');
    // Adjust service worker registration to use relative path (./sw.js)
    indexHtml = indexHtml.replace("navigator.serviceWorker.register('/sw.js')", "navigator.serviceWorker.register('./sw.js')");
    // Update script/link references to point to the same filename (bundled files are placed in dist/ by esbuild)
    // (We keep names the same since outdir is the served root.)
    fs.writeFileSync(indexDest, indexHtml, 'utf8');
  }
  console.log('Build completed. Files in dist/');
}).catch(() => process.exit(1));
