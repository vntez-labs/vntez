/** Regenerate app copies from the user-provided logo and the shared favicon trace. */
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const fromApp = createRequire(path.join(root, 'apps/console/package.json'));
const fromNext = createRequire(fromApp.resolve('next/package.json'));
const sharp = fromNext('sharp');
const logo = path.join(root, 'apps/web/public/logo.png');
const optimizedLogo = await sharp(logo).resize(256, 256, { fit: 'inside' }).webp({ quality: 90 }).toBuffer();
const favicon = await readFile(path.join(root, 'packages/ui/assets/favicon.svg'));
const apple = await sharp(favicon).resize(148, 148).extend({
  top: 16, bottom: 16, left: 16, right: 16, background: '#FAFAFA',
}).flatten({ background: '#FAFAFA' }).png().toBuffer();
for (const app of ['web', 'console', 'docs', 'legal']) {
  const publicDir = path.join(root, `apps/${app}/public`);
  await mkdir(publicDir, { recursive: true });
  if (app !== 'web') await copyFile(logo, path.join(publicDir, 'logo.png'));
  await writeFile(path.join(publicDir, 'logo.webp'), optimizedLogo);
  await writeFile(path.join(publicDir, 'favicon.svg'), favicon);
  await writeFile(path.join(publicDir, 'apple-touch-icon.png'), apple);
}
console.log('Shared VNTEZ branding synchronized to Web, Console, Docs and Legal.');
