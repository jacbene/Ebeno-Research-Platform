import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasTable('project_references');
  if (!exists) {
    await knex.schema.createTable('project_references', (table) => {
      table.string('id').primary();
      table.string('project_id').notNullable();
      table.string('user_id').notNullable();
      table.string('title').notNullable();
      table.text('authors').notNullable();
      table.integer('year');
      table.string('reference_type').notNullable().defaultTo('ARTICLE');
      table.string('journal').nullable();
      table.string('publisher').nullable();
      table.string('volume').nullable();
      table.string('issue').nullable();
      table.string('pages').nullable();
      table.text('abstract').nullable();
      table.string('doi').nullable();
      table.string('isbn').nullable();
      table.string('url').nullable();
      table.string('citation_key').nullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.index(['project_id']);
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('project_references');
}
