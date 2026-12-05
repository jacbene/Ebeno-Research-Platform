import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasExamples = await knex.schema.hasColumn('codes', 'examples');
  if (!hasExamples) {
    await knex.schema.alterTable('codes', (table) => {
      table.text('examples').nullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  if (await knex.schema.hasColumn('codes', 'examples')) {
    await knex.schema.alterTable('codes', (table) => {
      table.dropColumn('examples');
    });
  }
}
