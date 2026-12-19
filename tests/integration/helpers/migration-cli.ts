import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

// Lance le vrai point d'entrée utilisé par la CI et, plus tard, par Neon.
export function runMigrationCli(databaseUrl: string, directory?: string) {
  const args = ["--disable-warning=ExperimentalWarning", "scripts/db/migrate.mts"];
  if (directory) args.push("--dir", directory);

  return execFileAsync(process.execPath, args, {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_MIGRATION_URL: databaseUrl },
  });
}
