import { getStore } from '@netlify/blobs';
import { handleGuestbook, pageNoteIds } from '../../server/guestbook.mjs';

export default async request => {
  try {
  const blobs = getStore({ name: 'after-coffee-guestbook', consistency: 'strong' });
  return handleGuestbook(request, {
    async listNotes(options) {
      const { blobs: entries } = await blobs.list({ prefix: 'notes/' });
      const page = pageNoteIds(entries.map(entry => entry.key.slice(6)), options);
      const notes = (await Promise.all(page.ids.map(id => blobs.get(`notes/${id}`, { type: 'json' })))).filter(Boolean);
      return { notes, total: page.total, nextCursor: page.nextCursor };
    },
    saveNote: note => blobs.setJSON(`notes/${note.id}`, note),
  });
  } catch { return Response.json({ error: 'Guest notes are unavailable right now. Please try again.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
};
export const config = { path: '/api/guestbook', rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize: 60, windowLimit: 20 } };
