// Bring the database up to the current Prisma schema before `next dev`
// starts, with no manual step. Handles all three states:
//
//  - Fresh database: applies every migration in prisma/migrations.
//  - Database created before migrations existed (like the original local
//    dev database): the baseline migration is recorded as already
//    applied, then the fix migration runs and converts the old text
//    status columns to enums with USING casts, keeping all data.
//  - Already migrated: everything is a no-op.
//
// Run by `npm run dev`. Exits non-zero (so the dev server never starts
// against a broken schema) if the migration itself fails.
import { execFileSync } from "node:child_process";

const npx = process.platform === "win32" ? "npx.cmd" : "npx";

function run(args, quiet = false) {
  try {
    execFileSync(npx, ["prisma", ...args], {
      stdio: quiet ? "ignore" : "inherit",
    });
    return true;
  } catch {
    return false;
  }
}

// Baseline for pre-migration databases. Fails (harmlessly) when the
// baseline is already recorded or the database is fresh — in both cases
// `migrate deploy` below does the right thing. Output is silenced so an
// already-migrated database does not print a scary-looking P3008 error
// on every `npm run dev`; a real problem still surfaces from deploy.
run(["migrate", "resolve", "--applied", "20261130190000_baseline"], true);

if (!run(["migrate", "deploy"])) {
  console.error(
    "\nDatabase migration failed — fix the error above, then run `npm run dev` again.\n" +
      "Your data was not deleted: the migration converts columns in place and never drops tables."
  );
  process.exit(1);
}
