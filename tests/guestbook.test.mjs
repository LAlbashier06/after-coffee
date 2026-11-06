import test from 'node:test';
import assert from 'node:assert/strict';
import { handleGuestbook, pageNoteIds } from '../server/guestbook.mjs';

const valid = { name: 'Test visitor', location: 'Tondo, Manila', avatar: 'female', topic: 'drinks', message: 'Test note for the guestbook.', website: '' };
const request = (data, headers = {}) => new Request('https://after.test/api/guestbook', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://after.test', ...headers }, body: JSON.stringify(data) });
const store = () => { const notes = []; return { notes, async listNotes(options) { const page = pageNoteIds(notes.map(note => note.id), options); return { notes: page.ids.map(id => notes.find(note => note.id === id)), total: page.total, nextCursor: page.nextCursor }; }, async saveNote(note) { notes.push(note); } }; };

test('a saved note is available to independent readers and anonymous names remain anonymous', async () => {
  const storage = store();
  const posted = await handleGuestbook(request({ ...valid, name: '' }), storage);
  assert.equal(posted.status, 201); const { note } = await posted.json();
  assert.equal(note.name, 'Anonymous'); assert.equal(note.location, valid.location);
  assert.match(note.id, /^\d+-[a-f0-9-]+$/);
  const read = await handleGuestbook(new Request('https://after.test/api/guestbook'), storage);
  assert.equal(read.headers.get('Cache-Control'), 'no-store');
  assert.equal(read.headers.get('Netlify-CDN-Cache-Control'), 'no-store');
  assert.equal(read.status, 200); assert.deepEqual((await read.json()).notes, [note]);
});
test('independent simultaneous posts never overwrite one another', async () => {
  const storage = store();
  const replies = await Promise.all([handleGuestbook(request(valid), storage), handleGuestbook(request({ ...valid, name: 'Second test visitor' }), storage)]);
  assert.ok(replies.every(reply => reply.status === 201)); assert.equal(storage.notes.length, 2);
  assert.notEqual(storage.notes[0].id, storage.notes[1].id);
});
test('validation rejects forged categories, oversized inputs, cross-origin writes and honeypot submissions', async () => {
  const storage = store();
  for (const data of [{ ...valid, avatar: 'other' }, { ...valid, topic: 'forged' }, { ...valid, message: 'no' }, { ...valid, name: 'x'.repeat(41) }, { ...valid, location: 'x'.repeat(61) }, { ...valid, message: 'x'.repeat(601) }]) assert.equal((await handleGuestbook(request(data), storage)).status, 422);
  assert.equal((await handleGuestbook(request({ ...valid, website: 'spam' }), storage)).status, 400);
  assert.equal((await handleGuestbook(request(valid, { Origin: 'https://other.test' }), storage)).status, 403);
  assert.equal((await handleGuestbook(request({ ...valid, message: 'x'.repeat(5000) }), storage)).status, 413);
  assert.equal((await handleGuestbook(new Request('https://after.test/api/guestbook', { method: 'DELETE' }), storage)).status, 405);
  assert.equal(storage.notes.length, 0);
});
test('storage failures report an error instead of claiming a note was saved', async () => {
  const storage = { async saveNote() { throw new Error('test storage failure'); }, async listNotes() { throw new Error('test storage failure'); } };
  assert.equal((await handleGuestbook(request(valid), storage)).status, 503);
  assert.equal((await handleGuestbook(new Request('https://after.test/api/guestbook'), storage)).status, 503);
});


test('50 notes paginate without overlaps, omissions or a forty-note cutoff', () => {
  const ids = Array.from({ length: 50 }, (_, i) => `${1700000000000 + i}-abcd`);
  const seen = []; let before = '';
  do { const page = pageNoteIds(ids, { limit: 12, before }); assert.equal(page.total, 50); seen.push(...page.ids); before = page.nextCursor; } while (before);
  assert.equal(seen.length, 50); assert.equal(new Set(seen).size, 50); assert.deepEqual(seen, ids.reverse());
});
