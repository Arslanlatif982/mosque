# Inverclyde Muslim Centre website

Next.js site for imcgreenock.co.uk, converted from the Lovable design. The new building appeal leads the home and donation pages.

## Run it

```sh
npm install
npm run dev
```

`npm test` checks the form, donation and prayer time rules. `npm run build` makes the production build.

## Change the content

Log in at `/admin`. Every page, photo, video, menu, news post and person can be changed there, and changes show as soon as they are saved. Messages from the contact and volunteer forms are in the panel too. Each save keeps the version before it, under Earlier versions.

To make a login, or set a new password, run this on the server as root:

```sh
/opt/mosque/node/bin/node /var/www/mosque/current/panel-login.mjs
```

To move an installed site from files to PostgreSQL, run `bash /var/www/mosque/current/database-setup.sh` once on the server as root. It makes a `mosque_site` user and database, leaves other databases alone, and the site copies in what was saved in files.

How it works:

- `src/content/schema.ts` defines every field. The site's types, the checks on saving and the panel's forms all come from it. To add a field, add it there and to `src/content/defaults.json`, then use it on the page.
- `src/content/defaults.json` holds the starting content. Once a section is saved in the panel, the saved one is used.
- With `DATABASE_URL` set, content, earlier versions, messages and logins are in PostgreSQL (`src/lib/backend.ts` makes the tables). Without it they are in files.
- Uploads are always files, in `/var/www/mosque/data` on the server (`.data` on your computer, or `DATA_DIR`). That folder also holds a copy of the content, which keeps the site up if the database stops. New versions of the site never touch it.
- **Back up both**: the folder, and the database with `sudo -u postgres pg_dump mosque_site > mosque_site.sql`.
- The panel needs a server with a disk. On Vercel the site works, but the panel does not.

Fundraising progress, bank details and the appeal video stay hidden until real values are added.

Prayer times are read every hour from the timetable on imcgreenock.co.uk (`src/lib/timetable.ts`), with a saved copy in `src/content/timetable.json` if that page cannot be reached. That timetable is calculated for London, without British Summer Time. When that page has no times for a date, the site repeats the times of the same date a year earlier. A yearly file added in the panel under Prayer times comes before both. Add one before moving the domain to this site, because the old page will be gone.

## Switch features on

The site runs without any settings. Copy the names from `.env.example` into Vercel under Project > Settings > Environment Variables, then redeploy.

- **Card donations:** `STRIPE_SECRET_KEY`. Start with a test key. Until it is set, the donation page asks people to email or call.
- **Contact and volunteer forms:** on the server, messages are kept in the panel. Supabase, Resend, or both can be added to send them elsewhere too. The Supabase tables are in `supabase/schema.sql`.
- **Web address:** `NEXT_PUBLIC_SITE_URL`, once the domain is connected.

## Hosting on your own server

The site runs at https://mosque.devnstage.xyz.

`deploy/server-setup.sh` prepares a Linux server with nginx (run once, as root). It makes a `mosque` user, `/var/www/mosque`, a service and an nginx site, and leaves other websites alone.

After every update to `main`, `.github/workflows/deploy.yml` tests and builds the site and attaches it to a GitHub release. The server checks for a new release every minute, installs it, and goes back to the previous version if the new one does not start. No keys are stored in GitHub. This relies on the repository being public.

Keys for the site itself, such as `STRIPE_SECRET_KEY`, go in `/etc/mosque.env` on the server, followed by `systemctl restart mosque`.
