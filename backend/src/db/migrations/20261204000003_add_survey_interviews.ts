import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasSurveyType = await knex.schema.hasColumn('project_surveys', 'survey_type');
  if (!hasSurveyType) {
    await knex.schema.alterTable('project_surveys', (table) => {
      table.string('survey_type').notNullable().defaultTo('QUESTIONNAIRE');
      table.string('interview_transcription_id').nullable();
    });
  }

  const hasSourceType = await knex.schema.hasColumn('survey_responses', 'source_type');
  if (!hasSourceType) {
    await knex.schema.alterTable('survey_responses', (table) => {
      table.string('source_type').notNullable().defaultTo('PUBLIC');
      table.string('source_reference_id').nullable();
      table.string('participant_name').nullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  if (await knex.schema.hasColumn('project_surveys', 'survey_type')) {
    await knex.schema.alterTable('project_surveys', (table) => {
      table.dropColumn('survey_type');
      table.dropColumn('interview_transcription_id');
    });
  }
  if (await knex.schema.hasColumn('survey_responses', 'source_type')) {
    await knex.schema.alterTable('survey_responses', (table) => {
      table.dropColumn('source_type');
      table.dropColumn('source_reference_id');
      table.dropColumn('participant_name');
    });
  }
}
