/**
 * Applies the missing files of `db/migrations` to the database of
 * DATABASE_URL. The web container runs it before the server starts
 * (deploy/compose.yaml). Locally, `yarn db:start` and
 * `yarn db:reset` run it.
 *
 * It keeps the applied versions in `migrations.schema_migrations`.
 * Each file runs in one transaction with its row. An advisory lock stops two
 * runs at the same time. A second run changes nothing.
 */
import { env } from "../env.ts";
import { planMigrations } from "../helpers/migrations/planMigrations.ts";
import { readFile, readdir } from "node:fs/promises";
import pg from "pg";

const migrationsUrl = new URL("../../db/migrations/", import.meta.url);

/** A random number. Only this script takes this advisory lock. */
const advisoryLockKey = 4_918_260_537;

const client = new pg.Client({
  connectionString: env.DATABASE_URL,
  application_name: "delingo-migrate",
});
await client.connect();

try {
  await client.query("select pg_advisory_lock($1)", [advisoryLockKey]);
  await client.query(`
    create schema if not exists migrations;
    create table if not exists migrations.schema_migrations (
      version text primary key,
      statements text[],
      name text,
      applied_at timestamptz not null default now()
    );
  `);
  const { rows } = await client.query<{ version: string }>(
    "select version from migrations.schema_migrations",
  );
  const pending = planMigrations({
    fileNames: await readdir(migrationsUrl),
    appliedVersions: rows.map((row) => row.version),
  });
  if (pending.length === 0) {
    console.log("The database has all migrations.");
  }
  for (const migration of pending) {
    const sql = await readFile(new URL(migration.fileName, migrationsUrl), {
      encoding: "utf8",
    });
    const startedAt = performance.now();
    try {
      await client.query("begin");
      await client.query(sql);
      await client.query(
        "insert into migrations.schema_migrations (version, statements, name) values ($1, $2, $3)",
        [migration.version, [sql], migration.name],
      );
      await client.query("commit");
    } catch (err) {
      await client.query("rollback");
      throw err;
    }
    console.log(`Applied migration ${migration.version}`, {
      name: migration.name,
      durationMs: Math.round(performance.now() - startedAt),
    });
  }
} finally {
  await client.end();
}
