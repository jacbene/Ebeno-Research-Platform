import request from 'supertest';
import app from '../../src/server';
import { getTestDb, setupTestDatabase, teardownTestDatabase, clearTestDatabase } from '../helpers/db';
import { createTestProject, createTestUser } from '../helpers/auth';

describe('Coded segment traceability', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  test('creates and retrieves a segment only from its source position', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    await getTestDb()('transcriptions').insert({
      id: 'transcription-traceable',
      title: 'Entretien traceable',
      status: 'COMPLETED',
      transcriptText: 'Un extrait important du terrain.',
      projectId: project.id,
      userId: owner.user.id,
    });

    const created = await request(app)
      .post('/api/codes/segments')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        documentId: 'transcription-traceable',
        documentType: 'transcription',
        codeName: 'Motivation',
        color: '#4A6CF7',
        startOffset: 3,
        endOffset: 10,
        selectedText: 'extrait',
      });
    expect(created.status).toBe(201);
    expect(created.body.success).toBe(true);

    const listed = await request(app)
      .get('/api/codes/segments/transcription/transcription-traceable')
      .set('Authorization', `Bearer ${owner.token}`);
    expect(listed.status).toBe(200);
    expect(listed.body.segments).toHaveLength(1);
    expect(listed.body.segments[0]).toMatchObject({
      code_name: 'Motivation',
      start_offset: 3,
      end_offset: 10,
      selected_text: 'extrait',
    });
  });

  test('rejects stale text and unauthorized document access', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    await getTestDb()('transcriptions').insert({
      id: 'transcription-private',
      title: 'Entretien privé',
      status: 'COMPLETED',
      transcriptText: 'Texte actuel.',
      projectId: project.id,
      userId: owner.user.id,
    });

    const stale = await request(app)
      .post('/api/codes/segments')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        documentId: 'transcription-private',
        documentType: 'transcription',
        codeName: 'Terrain',
        startOffset: 0,
        endOffset: 5,
        selectedText: 'ancien',
      });
    expect(stale.status).toBe(400);
    expect(stale.body.error).toContain('source');

    const outsider = await createTestUser();
    const denied = await request(app)
      .post('/api/codes/segments')
      .set('Authorization', `Bearer ${outsider.token}`)
      .send({
        documentId: 'transcription-private',
        documentType: 'transcription',
        codeName: 'Terrain',
        startOffset: 0,
        endOffset: 5,
        selectedText: 'Texte',
      });
    expect(denied.status).toBe(403);
  });

  test('only the segment author can delete it', async () => {
    const owner = await createTestUser();
    const member = await createTestUser();
    const project = await createTestProject(owner.user.id);
    await getTestDb()('project_members').insert({
      id: 'member-coder',
      projectId: project.id,
      userId: member.user.id,
      role: 'MEMBER',
    });
    await getTestDb()('transcriptions').insert({
      id: 'transcription-team',
      title: 'Entretien équipe',
      status: 'COMPLETED',
      transcriptText: 'Équipe de recherche.',
      projectId: project.id,
      userId: owner.user.id,
    });
    await getTestDb()('coded_segments').insert({
      id: 'segment-team',
      document_id: 'transcription-team',
      document_type: 'transcription',
      user_id: owner.user.id,
      code_name: 'Collaboration',
      color: '#4A6CF7',
      start_offset: 0,
      end_offset: 6,
      selected_text: 'Équipe',
    });

    const denied = await request(app)
      .delete('/api/codes/segments/segment-team')
      .set('Authorization', `Bearer ${member.token}`);
    expect(denied.status).toBe(403);

    const deleted = await request(app)
      .delete('/api/codes/segments/segment-team')
      .set('Authorization', `Bearer ${owner.token}`);
    expect(deleted.status).toBe(200);
  });

  test('exports the codebook with hierarchy, examples and linked excerpts', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    await getTestDb()('codes').insert([
      {
        id: 'code-parent',
        name: 'Expérience',
        description: 'Éléments liés aux vécus',
        examples: 'Comment les participants décrivent leur expérience',
        color: '#4A6CF7',
        projectId: project.id,
        userId: owner.user.id,
      },
      {
        id: 'code-child',
        name: 'Motivation',
        description: 'Raisons exprimées',
        examples: '« Je suis motivé parce que… »',
        color: '#10B981',
        parentId: 'code-parent',
        projectId: project.id,
        userId: owner.user.id,
      },
    ]);
    await getTestDb()('transcriptions').insert({
      id: 'transcription-codebook',
      title: 'Entretien codebook',
      status: 'COMPLETED',
      transcriptText: 'Je suis motivé par mon projet.',
      projectId: project.id,
      userId: owner.user.id,
    });
    await getTestDb()('coded_segments').insert({
      id: 'segment-codebook',
      document_id: 'transcription-codebook',
      document_type: 'transcription',
      user_id: owner.user.id,
      code_name: 'Motivation',
      color: '#10B981',
      start_offset: 0,
      end_offset: 23,
      selected_text: 'Je suis motivé',
    });

    const exported = await request(app)
      .get(`/api/codes/project/${project.id}/codebook/export`)
      .set('Authorization', `Bearer ${owner.token}`);

    expect(exported.status).toBe(200);
    expect(exported.headers['content-type']).toContain('text/csv');
    expect(exported.text).toContain('Motivation');
    expect(exported.text).toContain('Raisons exprimées');
    expect(exported.text).toContain('Expérience');
    expect(exported.text).toContain('Entretien codebook');
  });

  test('exports an inter-case comparison with source identifiers and counts', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    await getTestDb()('transcriptions').insert([
      {
        id: 'case-one',
        title: 'Cas un',
        status: 'COMPLETED',
        transcriptText: 'Premier cas.',
        projectId: project.id,
        userId: owner.user.id,
      },
      {
        id: 'case-two',
        title: 'Cas deux',
        status: 'COMPLETED',
        transcriptText: 'Deuxième cas.',
        projectId: project.id,
        userId: owner.user.id,
      },
    ]);
    await getTestDb()('coded_segments').insert({
      id: 'case-segment',
      document_id: 'case-one',
      document_type: 'transcription',
      user_id: owner.user.id,
      code_name: 'Confiance',
      color: '#4A6CF7',
      start_offset: 0,
      end_offset: 7,
      selected_text: 'Premier',
    });

    const exported = await request(app)
      .get(`/api/codes/cases/${project.id}/export`)
      .set('Authorization', `Bearer ${owner.token}`);

    expect(exported.status).toBe(200);
    expect(exported.headers['content-type']).toContain('text/csv');
    expect(exported.text).toContain('Cas un');
    expect(exported.text).toContain('Cas deux');
    expect(exported.text).toContain('Confiance');
    expect(exported.text).toContain('Premier');
  });
});
