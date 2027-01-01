// Makes a login for the admin panel, or sets a new password for one. Run on the server:
//   /opt/mosque/node/bin/node /var/www/mosque/current/panel-login.mjs
import { randomBytes, scryptSync } from "node:crypto";
import { chmodSync, mkdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { createInterface } from "node:readline";

const here = path.dirname(realpathSync(process.argv[1]));
const inRelease = path.basename(path.dirname(here)) === "releases";
const data = process.env.DATA_DIR || (inRelease ? path.resolve(here, "../../data") : path.resolve(".data"));

// The website's settings file says whether there is a database. Only root can read it.
let database = process.env.DATABASE_URL;
try { database ||= /^DATABASE_URL=(.+)$/m.exec(readFileSync("/etc/mosque.env", "utf8"))?.[1]; } catch {}

// Files must belong to the user that runs the website, not to root.
if (process.getuid?.() === 0 && inRelease) {
  const owner = statSync(path.dirname(data));
  process.setgroups([owner.gid]);
  process.setgid(owner.gid);
  process.setuid(owner.uid);
}

const stop = (message) => { console.error(`\n${message}`); process.exit(1); };
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
let hidden = false;
const write = rl._writeToOutput?.bind(rl);
rl._writeToOutput = (s) => { if (!hidden) write?.(s); };
async function ask(question, secret = false) {
  process.stdout.write(question);
  hidden = secret;
  const { value, done } = await lines.next();
  hidden = false;
  if (secret) process.stdout.write("\n");
  if (done) stop("Stopped. Nothing was changed.");
  return value;
}

console.log("Login for the website's admin panel. The password stays hidden while you type.\n");
const name = (await ask("Name to log in with (for example arslan): ")).trim().toLowerCase();
if (!/^[a-z0-9._-]{2,40}$/.test(name)) stop("Use 2 to 40 letters or numbers, without spaces.");
const password = await ask("New password, at least 12 characters: ", true);
if (password.length < 12 || password.length > 200) stop("The password needs 12 to 200 characters. Nothing was changed.");
if ((await ask("The same password again: ", true)) !== password) stop("The two passwords are different. Nothing was changed.");
rl.close();

const salt = randomBytes(16).toString("hex");
const stored = `${salt}:${scryptSync(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString("hex")}`;
let isNew;
if (database) {
  const { Client } = createRequire(realpathSync(process.argv[1]))("pg");
  const client = new Client({ connectionString: database, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    isNew = (await client.query("select 1 from users where name = $1", [name])).rowCount === 0;
    await client.query("insert into users values ($1, $2) on conflict (name) do update set password = excluded.password", [name, stored]);
    await client.end();
  } catch (e) {
    stop(`The database did not accept the change: ${e.message}`);
  }
} else {
  const file = path.join(data, "users.json");
  let users = {};
  try { users = JSON.parse(readFileSync(file, "utf8")); } catch (e) { if (e.code !== "ENOENT") throw e; }
  isNew = !Object.hasOwn(users, name);
  users[name] = stored;
  mkdirSync(data, { recursive: true, mode: 0o700 });
  writeFileSync(`${file}.tmp`, JSON.stringify(users), { mode: 0o600 });
  chmodSync(`${file}.tmp`, 0o600);
  renameSync(`${file}.tmp`, file);
}
console.log(`\nDONE: ${isNew ? "login made" : "password changed"} for "${name}". Open /admin on the website to log in.`);
