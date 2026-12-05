import request from 'supertest';
import app from '../../src/server';
import { getTestDb, setupTestDatabase, teardownTestDatabase, clearTestDatabase } from '../helpers/db';
import { createTestProject, createTestUser } from '../helpers/auth';

describe('Field note offline retries', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  test('does not duplicate or overwrite a note when a create request is retried', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    const payload = {
      id: 'bcaea923-6d3c-4a63-a407-8ef60d3ddff4',
      projectId: project.id,
      title: 'Observation initiale',
      content: 'Notes de terrain prises hors ligne.',
      type: 'OBSERVATION',
      deviceId: 'device-test',
    };

    const first = await request(app)
      .post('/api/field-data')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(payload);
    const retry = await request(app)
      .post('/api/field-data')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ ...payload, title: 'Titre modifié pendant la reprise' });

    expect(first.status).toBe(201);
    expect(retry.status).toBe(201);
    expect(retry.body.data.title).toBe(payload.title);
    const savedNotes = await getTestDb()('field_notes').where({ id: payload.id });
    expect(savedNotes).toHaveLength(1);
  });

  test('rejects reusing a note id owned by another user', async () => {
    const owner = await createTestUser();
    const ownerProject = await createTestProject(owner.user.id);
    const otherUser = await createTestUser();
    const otherProject = await createTestProject(otherUser.user.id);
    const payload = {
      id: 'a1fdab38-b127-4794-a105-9df5adf50f11',
      projectId: ownerProject.id,
      title: 'Note privée',
      content: 'Contenu privé',
      type: 'OBSERVATION',
    };

    await request(app)
      .post('/api/field-data')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(payload);

    const conflict = await request(app)
      .post('/api/field-data')
      .set('Authorization', `Bearer ${otherUser.token}`)
      .send({ ...payload, projectId: otherProject.id, title: 'Tentative de collision' });

    expect(conflict.status).toBe(409);
    const savedNote = await getTestDb()('field_notes').where({ id: payload.id }).first();
    expect(savedNote.user_id).toBe(owner.user.id);
    expect(savedNote.title).toBe(payload.title);
  });

  test('treats a repeated sync as successful without overwriting the saved note', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    const note = {
      id: '39b46df8-49f7-47dd-a42f-9f7fe6be1d12',
      projectId: project.id,
      title: 'Version synchronisée',
      content: 'Contenu déjà enregistré',
      type: 'OBSERVATION',
      deviceId: 'device-test',
      createdAt: new Date().toISOString(),
      syncVersion: 1,
    };

    await request(app)
      .post('/api/field-data')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(note);
    const sync = await request(app)
      .post(`/api/field-data/sync/${project.id}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ notes: [{ ...note, title: 'Ancienne version hors ligne' }] });

    expect(sync.status).toBe(200);
    expect(sync.body.imported).toBe(1);
    const savedNote = await getTestDb()('field_notes').where({ id: note.id }).first();
    expect(savedNote.title).toBe(note.title);
    expect(savedNote.content).toBe(note.content);
  });

  test('does not sync a note id belonging to another user', async () => {
    const owner = await createTestUser();
    const ownerProject = await createTestProject(owner.user.id);
    const otherUser = await createTestUser();
    const otherProject = await createTestProject(otherUser.user.id);
    const note = {
      id: 'c28df249-9503-43ae-8eac-e32cad27ca95',
      projectId: ownerProject.id,
      title: 'Note appartenant au propriétaire',
      content: 'Contenu privé',
      type: 'OBSERVATION',
    };
    await request(app)
      .post('/api/field-data')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(note);

    const sync = await request(app)
      .post(`/api/field-data/sync/${otherProject.id}`)
      .set('Authorization', `Bearer ${otherUser.token}`)
      .send({ notes: [{ ...note, projectId: otherProject.id, title: 'Collision' }] });

    expect(sync.status).toBe(409);
    const savedNote = await getTestDb()('field_notes').where({ id: note.id }).first();
    expect(savedNote.user_id).toBe(owner.user.id);
    expect(savedNote.title).toBe(note.title);
  });

  test('rejects empty updates and normalizes unsupported note types', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    const note = {
      id: '7775b2c9-9af7-448d-a1da-25a174e63af5',
      projectId: project.id,
      title: 'Note valide',
      content: 'Contenu valide',
      type: 'OBSERVATION',
    };

    await request(app)
      .post('/api/field-data')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(note);

    const emptyTitle = await request(app)
      .put(`/api/field-data/${note.id}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: '   ' });
    expect(emptyTitle.status).toBe(400);

    const updated = await request(app)
      .put(`/api/field-data/${note.id}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ type: 'UNSUPPORTED_TYPE' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.type).toBe('OBSERVATION');
  });
});
