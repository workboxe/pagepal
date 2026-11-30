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

## Android test APK

Run the **Android APK** workflow from the repository's Actions tab. The finished `.apk` appears under Releases. It works without a computer running, and is signed for testing only.
