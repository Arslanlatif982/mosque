import "server-only";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { dataPath, writeSafely } from "./store";

/** Logins are made on the server with panel-login.mjs, which writes the same format. */
type Users = Record<string, string>;
const COOKIE = "imc-admin";
const DAYS = 7;
export const MIN_PASSWORD = 12;

const hash = (password: string, salt: string) =>
  new Promise<Buffer>((done, fail) => scrypt(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, key) => (e ? fail(e) : done(key))));
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

async function readUsers(): Promise<Users> {
  try {
    return JSON.parse(await readFile(dataPath("users.json"), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw e;
  }
}
export const hasUsers = async () => Object.keys(await readUsers()).length > 0;

async function secret() {
  const file = dataPath("secret");
  try {
    return await readFile(file, "utf8");
  } catch {
    await mkdir(dataPath(), { recursive: true, mode: 0o700 });
    await writeFile(file, randomBytes(32).toString("hex"), { mode: 0o600, flag: "wx" }).catch(() => {});
    return readFile(file, "utf8");
  }
}
/** The stored password is part of the signature, so changing it signs every device out. */
const sign = async (user: string, until: string, stored: string) => createHmac("sha256", await secret()).update(`${user}\n${until}\n${stored}`).digest("hex");

async function check(user: string, password: string) {
  const users = await readUsers();
  const stored = Object.hasOwn(users, user) ? users[user]! : "";
  const [salt, key] = stored.split(":");
  const given = (await hash(password.slice(0, 200), salt || "none")).toString("hex");
  return Boolean(key) && same(given, key!);
}

/** At most 10 wrong passwords from one address in 15 minutes, and one check at a time. */
const attempts = new Map<string, { count: number; until: number }>();
let turn: Promise<unknown> = Promise.resolve();

export async function signIn(user: string, password: string): Promise<string | null> {
  const from = (await headers()).get("x-real-ip") ?? "local";
  const now = Date.now();
  for (const [k, v] of attempts) if (v.until < now) attempts.delete(k);
  const tried = attempts.get(from) ?? { count: 0, until: now + 15 * 60_000 };
  if (tried.count >= 10) return "Too many attempts. Wait 15 minutes, then try again.";
  attempts.set(from, { ...tried, count: tried.count + 1 });
  const job = turn.then(() => check(user, password));
  turn = job.catch(() => null);
  if (!(await job)) return "The name or password is not right.";
  attempts.delete(from);
  await startSession(user);
  return null;
}

async function startSession(user: string) {
  const until = String(Date.now() + DAYS * 86_400_000);
  const stored = (await readUsers())[user]!;
  const host = (await headers()).get("host") ?? "";
  (await cookies()).set(COOKIE, `${Buffer.from(user).toString("base64url")}.${until}.${await sign(user, until, stored)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: !/^(localhost|127\.0\.0\.1)(:|$)/.test(host),
    path: "/",
    maxAge: DAYS * 86_400,
  });
}
export const signOut = async () => (await cookies()).delete(COOKIE);

export async function currentUser(): Promise<string | null> {
  const [name, until, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!name || !until || !signature || !(Number(until) > Date.now())) return null;
  const user = Buffer.from(name, "base64url").toString();
  const users = await readUsers();
  const stored = Object.hasOwn(users, user) ? users[user]! : null;
  return stored && same(signature, await sign(user, until, stored)) ? user : null;
}
/** Every panel page and action calls this first. */
export async function requireUser() {
  return (await currentUser()) ?? redirect("/admin/login");
}

export async function changePassword(user: string, current: string, next: string): Promise<string | null> {
  if (next.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (next.length > 200) return "Use 200 characters or fewer.";
  const problem = await signIn(user, current);
  if (problem) return problem.startsWith("Too many") ? problem : "Your current password is not right.";
  const salt = randomBytes(16).toString("hex");
  await writeSafely(dataPath("users.json"), JSON.stringify({ ...(await readUsers()), [user]: `${salt}:${(await hash(next, salt)).toString("hex")}` }));
  await startSession(user);
  return null;
}
