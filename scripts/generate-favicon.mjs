// Self-contained square SVG: keep the original photo intact and frame the face.
// Run again after replacing public/images/about-portrait.jpg.
import fs from 'node:fs';
const photo = fs.readFileSync(new URL('../public/images/about-portrait.jpg', import.meta.url)).toString('base64');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><clipPath id="frame"><rect width="256" height="256" rx="36"/></clipPath></defs><g clip-path="url(#frame)"><rect width="256" height="256" fill="#141419"/><image href="data:image/jpeg;base64,${photo}" x="-105" y="-130" width="456" height="608"/></g></svg>`;
fs.writeFileSync(new URL('../public/favicon.svg', import.meta.url), svg);
