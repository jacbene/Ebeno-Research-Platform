import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasOrcid = await knex.schema.hasColumn('users', 'orcidId');
  if (!hasOrcid) {
    await knex.schema.alterTable('users', (table) => {
      table.string('orcidId').nullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  if (await knex.schema.hasColumn('users', 'orcidId')) {
    await knex.schema.alterTable('users', (table) => {
      table.dropColumn('orcidId');
    });
  }
}
