# Ilyas Ahmad Khan - Portfolio (React + Firebase)

Public page at `/`, admin panel at `/#/admin`. It works right away with default content, even before Firebase is set up.

## 1. Run locally
```
npm install
npm run dev
```

## 2. Set up Firebase (for the admin panel)
1. Create a project at https://console.firebase.google.com
2. Add a **Web app** and copy its config values.
3. Build > **Authentication** > Sign-in method > enable **Email/Password**, then add your own user (Users tab). Copy that user's **UID**.
4. Build > **Firestore Database** > create database.
5. Firestore > Rules: paste `firestore.rules`, replace `YOUR_ADMIN_UID` with your UID, publish.
6. Copy `.env.example` to `.env` and fill in the four values (`VITE_API_KEY`, `VITE_AUTH_DOMAIN`, `VITE_PROJECT_ID`, `VITE_APP_ID`).
7. Authentication > Settings > Authorized domains: add `YOUR-USERNAME.github.io`.

## 3. Deploy to GitHub Pages
1. Create a GitHub repo and upload all files in this folder (keep the `.github` folder).
2. Repo > Settings > **Pages** > Source: **GitHub Actions**.
3. Repo > Settings > Secrets and variables > Actions > add four secrets with the same names and values as your `.env`.
4. Push to `main`. The workflow builds and publishes the site.
5. Your link: `https://YOUR-USERNAME.github.io/REPO-NAME/` and admin at the same link plus `#/admin`.

## Editing content
Log in at `/#/admin`. Change your photo link, bio, contact details, skills, experience and projects. Save, then refresh the public page.
Private repos cannot be pulled automatically, so add them as projects in the admin panel.

## Design v2 (Aurora Glass)
New admin fields: small tag, hero title and glowing words, hero paragraph, orbiting technologies, and an **app screenshot link** that appears inside the floating phone. Projects can have an optional badge such as LIVE.
