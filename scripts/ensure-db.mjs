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
// Run by `npm run dev`. If the migration fails, the app still starts:
// a failed migration never leaves the database half-changed (Prisma
// runs each migration in a transaction), so starting Next is safe and
// the registry simply keeps showing its "unavailable" message until
// the database is migrated. The failure is printed loudly below so it
// is not silently missed.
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
    "\n⚠️  DATABASE MIGRATION DID NOT APPLY — starting the app anyway.\n" +
      "Your data was not deleted: the migration converts columns in place and never drops tables.\n" +
      "The registry will still show 'Registry unavailable' until the migration succeeds.\n" +
      "Copy the error printed above this message and send it to Muse so the migration can be fixed.\n"
  );
  // Deliberately exit 0: a broken migration must never leave the
  // developer with no dev server at all.
}
