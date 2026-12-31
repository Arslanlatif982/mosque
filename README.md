# Inverclyde Muslim Centre website

Next.js site for imcgreenock.co.uk, converted from the Lovable design. The new building appeal leads the home and donation pages.

## Run it

```sh
npm install
npm run dev
```

`npm test` checks the form, donation and prayer time rules. `npm run build` makes the production build.

## Change the content

| What | Where |
| --- | --- |
| Contact details, team, appeal text, totals, bank details, appeal video | `src/content/site.ts` |
| Page wording | `src/content/pages.ts` |
| Photos | `public/media`, listed in `src/content/media.json` |
| Videos and the volunteer policy | `public/files` |

`npm run media` downloads the photos listed in `scripts/media-sources.json` again. It rewrites `media.json`, so it only suits photos that are still online.

Fundraising progress, bank details and the appeal video stay hidden until real values are added. 

Prayer times are read every hour from the timetable on imcgreenock.co.uk (`src/lib/timetable.ts`), with a saved copy in `src/content/timetable.json` if that page cannot be reached. That timetable is calculated for London, without British Summer Time. Correct the location there and this site follows. Before moving the domain to this site, choose a new source, because the old page will be gone.

## Switch features on

The site runs without any settings. Copy the names from `.env.example` into Vercel under Project > Settings > Environment Variables, then redeploy.

- **Card donations:** `STRIPE_SECRET_KEY`. Start with a test key. Until it is set, the donation page asks people to email or call.
- **Contact and volunteer forms:** Supabase, Resend, or both. Until one is set, the forms tell people to phone or email. The Supabase tables are in `supabase/schema.sql`.
- **Web address:** `NEXT_PUBLIC_SITE_URL`, once the domain is connected.

## Hosting on your own server

The site runs at https://mosque.devnstage.xyz.

`deploy/server-setup.sh` prepares a Linux server with nginx (run once, as root). It makes a `mosque` user, `/var/www/mosque`, a service and an nginx site, and leaves other websites alone.

After every update to `main`, `.github/workflows/deploy.yml` tests and builds the site and attaches it to a GitHub release. The server checks for a new release every minute, installs it, and goes back to the previous version if the new one does not start. No keys are stored in GitHub. This relies on the repository being public.

Keys for the site itself, such as `STRIPE_SECRET_KEY`, go in `/etc/mosque.env` on the server, followed by `systemctl restart mosque`.
