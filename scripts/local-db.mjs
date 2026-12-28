import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const action = process.argv[2] || "status";
const allowed = new Set(["start", "stop", "status"]);
if (!allowed.has(action)) {
  console.error("Uso: node scripts/local-db.mjs <start|stop|status>");
  process.exit(1);
}

const candidates = [
  process.env.PG_BIN,
  "D:\\Postgresql\\bin",
  "C:\\Program Files\\PostgreSQL\\19\\bin",
  "C:\\Program Files\\PostgreSQL\\17\\bin",
  "C:\\Program Files\\PostgreSQL\\16\\bin",
].filter(Boolean);

const binDir = candidates.find((dir) => existsSync(resolve(dir, "pg_ctl.exe")));
const pgCtl = binDir ? resolve(binDir, "pg_ctl.exe") : "pg_ctl";
const dataDir = resolve(process.cwd(), ".demo-pgdata");
const logFile = resolve(process.cwd(), ".demo-pg.log");
const port = process.env.DB_PORT || "5433";

if (!existsSync(dataDir)) {
  console.error(`No existe el directorio de datos local: ${dataDir}`);
  process.exit(1);
}

const args = ["-D", dataDir];
if (action === "start") {
  args.push("-l", logFile, "-o", `-p ${port}`, "start");
} else if (action === "stop") {
  args.push("-m", "fast", "stop");
} else {
  args.push("status");
}

const result = spawnSync(pgCtl, args, { stdio: "inherit" });
process.exit(result.status ?? 1);
