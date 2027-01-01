import { NoticeForm } from "@/components/admin/notice-form";
import { PageTitle } from "@/components/admin/page-title";
import { MIN_PASSWORD, requireUser } from "@/lib/auth";
import { setPassword } from "../../actions";

export default async function Page() {
  const user = await requireUser();
  return (
    <>
      <PageTitle title="Change password">Your other devices are logged out when you change it.</PageTitle>
      <div className="sheet narrow"><NoticeForm action={setPassword} button="Change password" busy="Changing…">
        <input type="hidden" name="username" value={user} autoComplete="username" />
        <label className="field">Current password<input name="current" type="password" required maxLength={200} autoComplete="current-password" /></label>
        <label className="field">New password, at least {MIN_PASSWORD} characters<input name="next" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" /></label>
        <label className="field">New password again<input name="again" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" /></label>
      </NoticeForm></div>
    </>
  );
}
