import { redirect } from "next/navigation";
import { NoticeForm } from "@/components/admin/notice-form";
import { currentUser, hasUsers } from "@/lib/auth";
import { canStore } from "@/lib/store";
import { login } from "../actions";

export default async function Page() {
  if (!canStore())
    return (
      <main className="login"><div className="card">
        <h1>Website panel</h1>
        <p>The panel works on the mosque’s own server. This copy of the website cannot save changes.</p>
      </div></main>
    );
  if (await currentUser()) redirect("/admin");
  const ready = await hasUsers();
  return (
    <main className="login">
      <div className="card">
        <h1>Website panel</h1>
        {ready ? (
          <NoticeForm action={login} button="Log in" busy="Logging in…">
            <label className="field">Name<input name="name" required maxLength={40} autoComplete="username" autoCapitalize="none" /></label>
            <label className="field">Password<input name="password" type="password" required maxLength={200} autoComplete="current-password" /></label>
          </NoticeForm>
        ) : (
          <>
            <p>Nobody can log in yet. Run this on the server as root, and choose your own name and password:</p>
            <code>/opt/mosque/node/bin/node /var/www/mosque/current/panel-login.mjs</code>
            <p>Then reload this page.</p>
          </>
        )}
      </div>
    </main>
  );
}
