import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { handleGuestbook, pageNoteIds } from '../server/guestbook.mjs';

export default function guestbookPreview() {
  const directory = join(process.cwd(), 'work', 'guestbook-preview');
  const store = {
    async listNotes(options) {
      await mkdir(directory, { recursive: true });
      const ids = (await readdir(directory)).filter(name => /^\d+-[a-f0-9-]+\.json$/.test(name)).map(name => name.slice(0, -5));
      const page = pageNoteIds(ids, options);
      const notes = await Promise.all(page.ids.map(async id => JSON.parse(await readFile(join(directory, `${id}.json`), 'utf8'))));
      return { notes, total: page.total, nextCursor: page.nextCursor };
    },
    async saveNote(note) { await mkdir(directory, { recursive: true }); await writeFile(join(directory, `${note.id}.json`), JSON.stringify(note), { flag: 'wx' }); },
  };
  const install = server => { server.middlewares.use('/api/guestbook', async (req, res) => {
    const chunks = []; let size = 0;
    for await (const chunk of req) { size += chunk.length; if (size > 4096) { res.writeHead(413); res.end('{"error":"That note is too long."}'); return; } chunks.push(chunk); }
    const origin = `http://${req.headers.host}`;
    const request = new Request(`${origin}/api/guestbook${req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''}`, { method: req.method, headers: req.headers, ...(req.method === 'POST' ? { body: Buffer.concat(chunks) } : {}) });
    const result = await handleGuestbook(request, store, 'preview');
    res.writeHead(result.status, Object.fromEntries(result.headers)); res.end(await result.text());
  }); };
  return { name: 'after-coffee-guestbook-preview', configureServer: install, configurePreviewServer: install };
}
