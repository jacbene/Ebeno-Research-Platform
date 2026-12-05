import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('memos', (table) => {
    table.string('codeId').nullable();
    table.string('sourceType').nullable();
    table.string('sourceId').nullable();
    table.integer('sourceStartOffset').nullable();
    table.integer('sourceEndOffset').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('memos', (table) => {
    table.dropColumn('codeId');
    table.dropColumn('sourceType');
    table.dropColumn('sourceId');
    table.dropColumn('sourceStartOffset');
    table.dropColumn('sourceEndOffset');
  });
}
