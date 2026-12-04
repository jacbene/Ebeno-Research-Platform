import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable('peer_review_submissions'))) {
    await knex.schema.createTable('peer_review_submissions', (table) => {
      table.string('id').primary();
      table.string('project_id').notNullable();
      table.string('author_id').notNullable();
      table.string('title').notNullable();
      table.text('draft').notNullable();
      table.string('status').notNullable().defaultTo('SUBMITTED');
      table.integer('version').notNullable().defaultTo(1);
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.index(['project_id']);
      table.index(['author_id']);
    });
  }

  if (!(await knex.schema.hasTable('peer_reviews'))) {
    await knex.schema.createTable('peer_reviews', (table) => {
      table.string('id').primary();
      table.string('submission_id').notNullable();
      table.string('reviewer_id').notNullable();
      table.string('decision').nullable();
      table.text('comments').nullable();
      table.timestamp('submitted_at').nullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.foreign('submission_id').references('peer_review_submissions.id').onDelete('CASCADE');
      table.unique(['submission_id', 'reviewer_id']);
      table.index(['reviewer_id']);
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('peer_reviews');
  await knex.schema.dropTableIfExists('peer_review_submissions');
}
