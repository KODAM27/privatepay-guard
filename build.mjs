// Static hosting build (GitHub Pages): one self-contained ESM bundle.
// The Anoma SDK loads its WASM via `new URL("../../generated/web/wasm-bindgen/index_bg.wasm", import.meta.url)`;
// in an IIFE bundle import.meta.url is empty and the SDK never loads.
// ESM keeps import.meta.url real. The WASM is embedded as a base64 data URL
// so dist/ is a single text file: no binary asset to upload, and the site
// works from any subpath (e.g. https://kodam27.github.io/privatepay-guard/).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  format: 'esm',
  outfile: 'dist/app.js',
  loader: { '.wasm': 'file' },
});
const wasmB64 = readFileSync(
  'node_modules/@anomaorg/arm-bindings/generated/web/wasm-bindgen/index_bg.wasm',
).toString('base64');
const bundle = readFileSync('dist/app.js', 'utf8');
const patched = bundle.replaceAll(
  '../../generated/web/wasm-bindgen/index_bg.wasm',
  `data:application/wasm;base64,${wasmB64}`,
);
if (patched === bundle) throw new Error('WASM path not found in bundle — SDK layout changed?');
writeFileSync('dist/app.js', patched);
rmSync('dist/index_bg.wasm', { force: true });
console.log(`build ok: dist/app.js (${patched.length} bytes, WASM embedded)`);
