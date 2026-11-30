# Campus printing

| Folder | What it is |
|---|---|
| `web/` | Print shop portal (`/shop`) and admin portal (`/admin`) |
| `mobile/` | Student app (Expo) |
| `shared/` | App details, theme, rules and demo data used by both |
| `docs/` | [Project report](docs/PROJECT_REPORT.md) and [discovery notes](docs/DISCOVERY.md) |

## Run

```bash
cd web && npm install && npm run dev
```

```bash
cd mobile && npm install && npm start
```

App details live in `shared/data.ts`. Demo sign-in code: see `demo` in the same file.

## Deploy the web app on Vercel

Import this repository and set **Root Directory** to `web`. Keep "Include files outside of the root directory" switched on, because the app reads `shared/` and `scripts/`. No environment variables are needed yet. Each push to `main` then deploys.

## Student app on the web

The student app also runs in a browser. On a computer it shows as a phone-width column.

```bash
cd mobile && npm run build:web && npm run serve:web
```

To host it, add a second Vercel project from this repository and set **Root Directory** to `mobile`, again keeping files outside the root included. `mobile/vercel.json` holds the build settings. Then add the subdomain (for example `app.` your domain) under the project's Domains and create the DNS record Vercel shows.

If you change the name, logo or colours, run `npm start` in `mobile/` once and commit `mobile/assets/brand`, because the hosted build uses those files as they are.

## Android test APK

Run the **Android APK** workflow from the repository's Actions tab. It first opens the app on a virtual phone, and the finished `.apk` appears under Releases only if that works. It works without a computer running, and is signed for testing only.
