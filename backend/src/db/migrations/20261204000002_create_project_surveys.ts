import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable('project_surveys'))) {
    await knex.schema.createTable('project_surveys', (table) => {
      table.string('id').primary();
      table.string('project_id').notNullable();
      table.string('user_id').notNullable();
      table.string('title').notNullable();
      table.text('description').nullable();
      table.string('status').notNullable().defaultTo('DRAFT');
      table.string('share_link').nullable().unique();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.index(['project_id']);
    });
  }

  if (!(await knex.schema.hasTable('survey_questions'))) {
    await knex.schema.createTable('survey_questions', (table) => {
      table.string('id').primary();
      table.string('survey_id').notNullable();
      table.string('text').notNullable();
      table.string('question_type').notNullable();
      table.text('options').nullable();
      table.boolean('required').notNullable().defaultTo(false);
      table.integer('position').notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.foreign('survey_id').references('project_surveys.id').onDelete('CASCADE');
    });
  }

  if (!(await knex.schema.hasTable('survey_responses'))) {
    await knex.schema.createTable('survey_responses', (table) => {
      table.string('id').primary();
      table.string('survey_id').notNullable();
      table.text('answers').notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.foreign('survey_id').references('project_surveys.id').onDelete('CASCADE');
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('survey_responses');
  await knex.schema.dropTableIfExists('survey_questions');
  await knex.schema.dropTableIfExists('project_surveys');
}
