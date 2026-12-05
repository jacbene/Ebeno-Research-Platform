import AdmZip from 'adm-zip';
import { getTestDb, setupTestDatabase, teardownTestDatabase, clearTestDatabase } from '../helpers/db';
import { createTestProject, createTestUser } from '../helpers/auth';
import { exportProject } from '../../src/services/exportService';

describe('Project export traceability', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  test('includes project metadata, codebook and linked coded segments', async () => {
    const owner = await createTestUser();
    const project = await createTestProject(owner.user.id);
    await getTestDb()('codes').insert({
      id: 'export-code',
      name: 'Motivation',
      description: 'Raisons exprimées',
      examples: 'Je suis motivé',
      color: '#10B981',
      projectId: project.id,
      userId: owner.user.id,
    });
    await getTestDb()('transcriptions').insert({
      id: 'export-transcription',
      title: 'Entretien exporté',
      status: 'COMPLETED',
      transcriptText: 'Je suis motivé par mon projet.',
      projectId: project.id,
      userId: owner.user.id,
    });
    await getTestDb()('coded_segments').insert({
      id: 'export-segment',
      document_id: 'export-transcription',
      document_type: 'transcription',
      user_id: owner.user.id,
      code_name: 'Motivation',
      color: '#10B981',
      start_offset: 0,
      end_offset: 13,
      selected_text: 'Je suis motiv',
    });
    await getTestDb()('memos').insert({
      id: 'export-memo',
      title: 'Mémo traçable',
      content: 'Ce passage révèle une motivation personnelle.',
      userId: owner.user.id,
      projectId: project.id,
      codeId: 'export-code',
      sourceType: 'segment',
      sourceId: 'export-segment',
      sourceStartOffset: 0,
      sourceEndOffset: 13,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const buffer = await exportProject(project.id, owner.user.id);
    const zip = new AdmZip(buffer);
    const entryNames = zip.getEntries().map(entry => entry.entryName);

    expect(entryNames).toContain('projet_Test_Project/metadata.json');
    expect(entryNames).toContain('projet_Test_Project/analyse/codes.json');
    expect(entryNames).toContain('projet_Test_Project/analyse/codebook.csv');
    expect(entryNames).toContain('projet_Test_Project/analyse/coded_segments.json');
    expect(entryNames).toContain('projet_Test_Project/analyse/trace_manifest.json');

    const segments = JSON.parse(zip.readAsText('projet_Test_Project/analyse/coded_segments.json'));
    expect(segments).toEqual(expect.arrayContaining([
      expect.objectContaining({
        id: 'export-segment',
        codeName: 'Motivation',
        sourceId: 'export-transcription',
        sourceTitle: 'Entretien exporté',
        startOffset: 0,
        endOffset: 13,
        selectedText: 'Je suis motiv',
      }),
    ]));

    const trace = JSON.parse(zip.readAsText('projet_Test_Project/analyse/trace_manifest.json'));
    expect(trace.memoLinks).toEqual(expect.arrayContaining([
      expect.objectContaining({
        memoId: 'export-memo',
        codeId: 'export-code',
        sourceType: 'segment',
        sourceId: 'export-segment',
      }),
    ]));
  });
});
