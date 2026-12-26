/**
 * A Postgres database for trying /studio on this computer. Run: npm run studio:db
 * Then put DATABASE_URL=postgres://postgres@127.0.0.1:5433/postgres in .env.local.
 * Data stays in .studio-data (not in Git). MEMORY=1 forgets everything on exit.
 */
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

async function main() {
  const db = await PGlite.create(process.env.MEMORY ? "memory://" : "./.studio-data");
  const port = Number(process.env.PORT) || 5433;
  await new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 20 }).start();
  console.log(`Studio test database: postgres://postgres@127.0.0.1:${port}/postgres`);
}
main().catch((e) => { console.error(e); process.exit(1); });
