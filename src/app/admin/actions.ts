"use server";
import { redirect } from "next/navigation";
import { isSection } from "@/content/schema";
import { changePassword, requireUser, signIn, signOut } from "@/lib/auth";
import { deleteMessage } from "@/lib/messages";
import { earlierVersion, getContent, saveSection, versionOf, type SaveResult } from "@/lib/store";

export type Notice = { ok: boolean; message: string } | null;
const value = (form: FormData, key: string) => String(form.get(key) ?? "");

export async function login(_: Notice, form: FormData): Promise<Notice> {
  const problem = await signIn(value(form, "name").trim().toLowerCase(), value(form, "password"));
  if (problem) return { ok: false, message: problem };
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

export async function save(key: string, data: unknown, version: string): Promise<SaveResult> {
  const user = await requireUser();
  if (!isSection(key)) return { ok: false, message: "This part of the website does not exist." };
  return saveSection(key, data, version, user);
}

export async function restore(_: Notice, form: FormData): Promise<Notice> {
  const user = await requireUser();
  const earlier = await earlierVersion(value(form, "id"));
  if (!earlier || !isSection(earlier.key)) return { ok: false, message: "That version is no longer kept." };
  const result = await saveSection(earlier.key, earlier.value, versionOf((await getContent())[earlier.key]), user);
  return result.ok ? { ok: true, message: "Restored. The website shows this version now." } : { ok: false, message: result.message.replace("Check the fields marked in red.", "That version does not fit the website any more.") };
}

export async function removeMessage(form: FormData) {
  await requireUser();
  await deleteMessage(value(form, "id"));
  redirect("/admin/messages");
}

export async function setPassword(_: Notice, form: FormData): Promise<Notice> {
  const user = await requireUser();
  if (value(form, "next") !== value(form, "again")) return { ok: false, message: "The two new passwords are different." };
  const problem = await changePassword(user, value(form, "current"), value(form, "next"));
  return problem ? { ok: false, message: problem } : { ok: true, message: "Your password is changed. Other devices are logged out." };
}
