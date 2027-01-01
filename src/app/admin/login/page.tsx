import Image from "next/image";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import logo from "@/app/icon.png";
import { NoticeForm } from "@/components/admin/notice-form";
import { currentUser, hasUsers } from "@/lib/auth";
import { canStore } from "@/lib/paths";
import { getContent } from "@/lib/store";
import { login } from "../actions";

export default async function Page() {
  if (!canStore()) return <Frame><p>The panel works on the mosque’s own server. This copy of the website cannot save changes.</p></Frame>;
  if (await currentUser()) redirect("/admin");
  return (
    <Frame>
      {(await hasUsers()) ? (
        <>
          <p>Log in to change the website.</p>
          <NoticeForm action={login} button="Log in" busy="Logging in…">
            <label className="field">Name<input name="name" required maxLength={40} autoComplete="username" autoCapitalize="none" /></label>
            <label className="field">Password<input name="password" type="password" required maxLength={200} autoComplete="current-password" /></label>
          </NoticeForm>
        </>
      ) : (
        <>
          <p>Nobody can log in yet. Run this on the server as root, and choose your own name and password:</p>
          <code>/opt/mosque/node/bin/node /var/www/mosque/current/panel-login.mjs</code>
          <p>Then reload this page.</p>
        </>
      )}
      <a href="/">Back to the website</a>
    </Frame>
  );
}

async function Frame({ children }: { children: ReactNode }) {
  const { general, appeal } = await getContent();
  const picture = appeal.designs[0] ?? appeal.exterior;
  return (
    <main className="login">
      <div className="login-form">
        <div className="login-inner">
          <Image src={logo} alt="" width={64} height={64} priority />
          <h1>{general.name}</h1>
          {children}
        </div>
      </div>
      <div className="login-art" aria-hidden>
        {picture && <div className="arch"><Image src={picture.src} alt="" fill sizes="480px" priority /></div>}
      </div>
    </main>
  );
}
