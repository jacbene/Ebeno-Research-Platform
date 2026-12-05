import request from 'supertest';
import app from '../../src/server';
import { getTestDb, setupTestDatabase, teardownTestDatabase, clearTestDatabase } from '../helpers/db';
import { createTestProject, createTestUser } from '../helpers/auth';

describe('Memo traceability', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  test('links a memo to a project code and coded passage', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    await getTestDb()('codes').insert({
      id: 'memo-code',
      name: 'Motivation',
      description: 'Raisons exprimées',
      examples: 'Exemple analytique',
      color: '#10B981',
      projectId: project.id,
      userId: owner.user.id,
    });
    await getTestDb()('transcriptions').insert({
      id: 'memo-transcription',
      title: 'Entretien lié',
      status: 'COMPLETED',
      transcriptText: 'Je suis motivé par mon projet.',
      projectId: project.id,
      userId: owner.user.id,
    });
    await getTestDb()('coded_segments').insert({
      id: 'memo-segment',
      document_id: 'memo-transcription',
      document_type: 'transcription',
      user_id: owner.user.id,
      code_name: 'Motivation',
      color: '#10B981',
      start_offset: 0,
      end_offset: 13,
      selected_text: 'Je suis motiv',
    });

    const created = await request(app)
      .post('/api/memos')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        title: 'Interprétation',
        content: 'Ce passage indique une motivation interne.',
        projectId: project.id,
        codeId: 'memo-code',
        annotationId: 'memo-segment',
      });

    expect(created.status).toBe(201);
    expect(created.body.memo).toMatchObject({
      title: 'Interprétation',
      codeId: 'memo-code',
      annotationId: 'memo-segment',
      sourceType: 'segment',
      sourceId: 'memo-segment',
      sourceStartOffset: 0,
      sourceEndOffset: 13,
    });
  });

  test('rejects links outside the project', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    const outsider = await createTestUser();

    const outsiderMemo = await request(app)
      .post('/api/memos')
      .set('Authorization', `Bearer ${outsider.token}`)
      .send({
        title: 'Mémo refusé',
        content: 'Contenu privé',
        projectId: project.id,
        codeId: 'unknown-code',
      });

    expect(outsiderMemo.status).toBe(403);
  });
});
