import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable('field_notes'))) {
    await knex.schema.createTable('field_notes', (table) => {
      table.string('id').primary();
      table.string('title').notNullable();
      table.text('content').notNullable();
      table.string('type').notNullable().defaultTo('OBSERVATION');
      table.text('location').nullable();
      table.string('project_id').notNullable();
      table.string('user_id').notNullable();
      table.string('device_id').nullable();
      table.boolean('is_synced').notNullable().defaultTo(true);
      table.integer('sync_version').notNullable().defaultTo(1);
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.index(['project_id']);
      table.index(['created_at']);
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('field_notes');
}
