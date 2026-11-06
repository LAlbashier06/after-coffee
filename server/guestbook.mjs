import { randomUUID } from 'node:crypto';

const response = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
export function pageNoteIds(ids, { limit = 12, before = '' } = {}) {
  const sorted = [...ids].sort().reverse();
  const eligible = before ? sorted.filter(id => id < before) : sorted;
  const selected = eligible.slice(0, limit);
  return { ids: selected, total: sorted.length, nextCursor: eligible.length > limit ? selected.at(-1) : null };
}
export async function handleGuestbook(request, store, mode = 'public') {
  if (request.method === 'GET') {
    const url = new URL(request.url), limit = Number(url.searchParams.get('limit') || 12), before = url.searchParams.get('before') || '';
    if (!Number.isInteger(limit) || limit < 1 || limit > 24 || (before && !/^\d+-[a-f0-9-]+$/.test(before))) return response({ error: 'Choose a valid notes page.' }, 400);
    try { return response({ ...await store.listNotes({ limit, before }), mode }); }
    catch { return response({ error: 'Notes are unavailable right now. Please try again.' }, 503); }
  }
  if (request.method !== 'POST') return response({ error: 'Method not allowed.' }, 405);
  if (request.headers.get('origin') && request.headers.get('origin') !== new URL(request.url).origin) return response({ error: 'Please leave your note from the After Coffee website.' }, 403);
  if (!request.headers.get('content-type')?.includes('application/json')) return response({ error: 'Please send the note using the form.' }, 415);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > 4096) return response({ error: 'That note is too long.' }, 413);
  let input;
  try { input = JSON.parse(text); } catch { return response({ error: 'Please check your note and try again.' }, 400); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return response({ error: 'Please check the form.' }, 400);
  if (input.website) return response({ error: 'Please try again.' }, 400);
  const { avatar, topic } = input;
  if (!['male', 'female'].includes(avatar) || !['visit', 'drinks', 'pasta', 'pastries'].includes(topic)) return response({ error: 'Choose an avatar and a topic.' }, 422);
  if (typeof input.name !== 'string' || input.name.length > 40 || typeof input.location !== 'string' || input.location.length > 60 || typeof input.message !== 'string' || input.message.trim().length < 5 || input.message.length > 600) return response({ error: 'Use up to 40 characters for your name, 60 for your location, and 5–600 for your note.' }, 422);
  const note = { id: `${Date.now()}-${randomUUID()}`, name: input.name.trim() || 'Anonymous', location: input.location.trim(), message: input.message.trim(), avatar, topic, createdAt: new Date().toISOString() };
  try { await store.saveNote(note); return response({ note, mode }, 201); }
  catch { return response({ error: 'Your note could not be saved. Your text is still here; please try again.' }, 503); }
}
