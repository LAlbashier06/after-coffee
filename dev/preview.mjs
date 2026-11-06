import { preview } from 'vite';
import guestbookPreview from './guestbook-preview.mjs';

const index = process.argv.indexOf('--port');
const port = index < 0 ? 4322 : Number(process.argv[index + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Choose a valid preview port.');
const server = await preview({ configFile: false, appType: 'mpa', build: { outDir: 'dist' }, preview: { host: '127.0.0.1', port, strictPort: true }, plugins: [guestbookPreview()] });
server.printUrls();
