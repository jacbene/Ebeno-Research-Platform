import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasParentId = await knex.schema.hasColumn('codes', 'parentId');
  if (!hasParentId) {
    await knex.schema.alterTable('codes', (table) => {
      table.string('parentId').nullable();
      table.foreign('parentId').references('codes.id').onDelete('SET NULL');
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  if (await knex.schema.hasColumn('codes', 'parentId')) {
    await knex.schema.alterTable('codes', (table) => {
      table.dropForeign(['parentId']);
      table.dropColumn('parentId');
    });
  }
}
