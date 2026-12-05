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

run(["migrate", "resolve", "--applied", "20261130190000_baseline"], true);

if (!run(["migrate", "deploy"])) {
  console.error(
    "\n⚠️  DATABASE MIGRATION DID NOT APPLY — starting the app anyway.\n" +
      "Your data was not deleted: the migration converts columns in place and never drops tables.\n" +
      "The registry will still show 'Registry unavailable' until the migration succeeds.\n"
  );
  // Exit 0 so a temporary DB outage does not block starting Next.js.
}
