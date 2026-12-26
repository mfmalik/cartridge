// npm run build  ->  writes a single self-contained index.html
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const js = (await esbuild.build({
  entryPoints: ['src/main.jsx'], bundle: true, minify: true, write: false, format: 'iife',
  jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, charset: 'utf8',
})).outputFiles[0].text.replace(/<\/script/g, '<\\/script');

const font = readFileSync('node_modules/@fontsource/exo-2/files/exo-2-latin-900-italic.woff2').toString('base64');
const css = `@font-face{font-family:"Exo 2";font-style:italic;font-weight:900;font-display:swap;src:url(data:font/woff2;base64,${font}) format("woff2")}\n`
  + readFileSync('src/styles.css', 'utf8');

const html = readFileSync('src/template.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
writeFileSync('index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
