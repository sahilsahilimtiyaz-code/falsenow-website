import { build } from 'esbuild';

const result = await build({
  entryPoints: ['src/immersive.js'],
  bundle: true,
  format: 'iife',
  globalName: 'FNImmersive',
  target: ['es2020'],
  minify: true,
  legalComments: 'none',
  outfile: 'public/js/immersive.bundle.min.js',
  metafile: true
});

const bytes = Object.values(result.metafile.outputs).reduce((sum, item) => sum + item.bytes, 0);
console.log(`Built public/js/immersive.bundle.min.js (${(bytes / 1024).toFixed(1)} kB)`);
