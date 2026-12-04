import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable('oauth_clients'))) {
    await knex.schema.createTable('oauth_clients', (table) => {
      table.string('id').primary();
      table.string('client_id').notNullable().unique();
      table.string('client_secret_hash').notNullable();
      table.string('name').notNullable();
      table.string('owner_id').notNullable();
      table.text('redirect_uris').notNullable();
      table.text('allowed_scopes').notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }

  if (!(await knex.schema.hasTable('oauth_authorization_codes'))) {
    await knex.schema.createTable('oauth_authorization_codes', (table) => {
      table.string('id').primary();
      table.string('code_hash').notNullable().unique();
      table.string('client_id').notNullable();
      table.string('user_id').notNullable();
      table.string('redirect_uri').notNullable();
      table.text('scopes').notNullable();
      table.timestamp('expires_at').notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }

  if (!(await knex.schema.hasTable('oauth_refresh_tokens'))) {
    await knex.schema.createTable('oauth_refresh_tokens', (table) => {
      table.string('id').primary();
      table.string('token_hash').notNullable().unique();
      table.string('client_id').notNullable();
      table.string('user_id').notNullable();
      table.text('scopes').notNullable();
      table.timestamp('expires_at').notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('oauth_refresh_tokens');
  await knex.schema.dropTableIfExists('oauth_authorization_codes');
  await knex.schema.dropTableIfExists('oauth_clients');
}
