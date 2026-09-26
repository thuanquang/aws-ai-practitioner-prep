import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadEnvConfig } from '@next/env';
import postgres from 'postgres';
import { GET, PUT } from '../src/app/api/certification/progress/route';
import { tracks } from '../src/lib/certification/tracks';
import { getDb } from '../src/lib/db';
import { compactProgress } from '../src/lib/certification/progress-storage';

test('Postgres API keeps certifications separate and protects stale progress', {
  skip: process.env.RUN_DATABASE_TESTS !== '1',
}, async t => {
  loadEnvConfig(process.cwd());
  const originalUrl = process.env.DATABASE_URL;
  assert.ok(originalUrl, 'A local Postgres URL is required for this opt-in test');
  const url = new URL(originalUrl);
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname), 'Integration tests create a disposable local database only');
  const admin = postgres(originalUrl, { max: 1, prepare: false });
  const name = `prep_verification_${crypto.randomUUID().replaceAll('-', '')}`;
  await admin.unsafe(`CREATE DATABASE "${name}"`);
  url.pathname = `/${name}`;
  process.env.DATABASE_URL = url.toString();
  t.after(async () => {
    await getDb().end();
    // Name is generated above, never taken from a user configuration.
    await admin.unsafe(`DROP DATABASE "${name}"`);
    await admin.end();
    process.env.DATABASE_URL = originalUrl;
  });
  await getDb().unsafe(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  const request = (id = '', data?: unknown) => new Request(`http://localhost/api/certification/progress${id ? `?track=${id}` : ''}`, {
    method: data ? 'PUT' : 'GET',
    headers: { 'Content-Type': 'application/json', origin: 'http://localhost' },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  const aif = tracks.aif.state.emptyProgress();
  aif.days = [2];
  const saa = tracks.saa.state.emptyProgress();
  saa.days = [28];
  saa.active = tracks.saa.state.makeRun(saa, 'mock', 'all', 65, 130);
  const frozenId = saa.active.ids.find(id => tracks.saa.questionById[id].kind === 'single')!;
  const frozenQuestion = saa.active.questionSnapshots![frozenId];
  // Simulate an old answer key that differs from today's runtime definition.
  frozenQuestion.correct = [(frozenQuestion.correct[0] + 1) % frozenQuestion.options.length];
  frozenQuestion.explanation = 'Retain the historical explanation and key across database storage.';
  saa.active.answers[frozenId] = [...frozenQuestion.correct];
  saa.history = [{...structuredClone(saa.active), id:crypto.randomUUID(), finishedAt:saa.active.startedAt+1000}];
  assert.equal((await PUT(request('', { revision: 0, progress: aif }))).status, 200);
  assert.equal((await PUT(request('saa', { revision: 0, progress: saa }))).status, 200);
  const storedAif = await (await GET(request())).json();
  const storedSaa = await (await GET(request('saa'))).json();
  assert.deepEqual(storedAif.progress.days, [2]);
  assert.deepEqual(storedSaa.progress.days, [28]);
  assert.equal(storedSaa.progress.active.ids.length, 65);
  assert.ok(Array.isArray(storedSaa.progress.snapshotPool), 'Database response uses compact frozen snapshots');
  assert.equal(storedSaa.progress.snapshotPool.length,65,'Identical active/history snapshots share the storage pool');
  const expanded = tracks.saa.state.progressSchema.parse(storedSaa.progress);
  assert.deepEqual(expanded.active,saa.active);
  assert.deepEqual(expanded.history,saa.history);
  assert.equal(tracks.saa.state.score(expanded.active!).correct,1,'Scoring after GET uses the frozen key rather than the live bank');
  assert.equal((await PUT(request('saa',{revision:storedSaa.revision,progress:compactProgress(expanded)}))).status,200);
  const roundTrip = await (await GET(request('saa'))).json();
  assert.deepEqual(tracks.saa.state.progressSchema.parse(roundTrip.progress),expanded,'A compact client save expands and repacks without losing session content');
  assert.notEqual(storedAif.workspaceId, storedSaa.workspaceId);
  assert.equal((await PUT(request('saa', { revision: 0, progress: saa }))).status, 409);
  assert.equal((await PUT(request('aif', { revision: 1, progress: saa }))).status, 400);
  assert.equal((await GET(request('invalid'))).status, 400);
  assert.equal((await PUT(request('invalid', { revision: 0, progress: saa }))).status, 400);
  assert.equal((await PUT(new Request('http://localhost/api/certification/progress?track=saa', {
    method: 'PUT', headers: { origin: 'https://elsewhere.example' }, body: JSON.stringify({ revision: 1, progress: saa }),
  }))).status, 403);
});
