import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('document_summaries', (table) => {
    table.string('provider').nullable();
    table.string('mode').nullable();
    table.string('status').notNullable().defaultTo('suggested');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('document_summaries', (table) => {
    table.dropColumn('provider');
    table.dropColumn('mode');
    table.dropColumn('status');
  });
}
