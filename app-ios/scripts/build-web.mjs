// Copies the web app (the folder above) into www/ for the iPhone app:
// - marks the page as running inside the app (no service worker, no install card, email links to the website)
// - bundles the Supabase library instead of loading it from a CDN, so sign-in works on a flaky gym connection
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), app = path.resolve(here, '..'), site = path.resolve(app, '..'), www = path.join(app, 'www');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www, { recursive: true });
for (const f of ['index.html', 'config.js', 'auth.js', 'social.js', 'notify.js', 'install.js', 'manifest.webmanifest']) fs.copyFileSync(path.join(site, f), path.join(www, f));
fs.cpSync(path.join(site, 'icons'), path.join(www, 'icons'), { recursive: true });
fs.copyFileSync(path.join(app, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js'), path.join(www, 'supabase.js'));
let html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
const cdn = /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@[^"]+"><\/script>/;
if (!cdn.test(html)) throw new Error('Supabase script tag not found in index.html');
html = html.replace(cdn, '<script src="supabase.js"></script>');
if (!html.includes('<head>')) throw new Error('no <head> in index.html');
html = html.replace('<head>', '<head>\n<script>window.GOLIATH_NATIVE="ios";</script>');
fs.writeFileSync(path.join(www, 'index.html'), html);
console.log('www ready:', fs.readdirSync(www).join(', '));
