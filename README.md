# G Narsimulu — AI Portfolio & Owner Admin

Next.js App Router portfolio backed by MongoDB Atlas, Cloudinary, and an owner-only admin panel at `/admin`.

- **Local run (Node 20.9+ / Node 24+):**
  ```bash
  npm install
  npm run dev      # http://localhost:3000
  ```
- **Photos:** `public/images/` (`hero-mono.webp`, `hero-color.webp`, `about.jpg`)
- **Optional videos:** `public/videos/` (`hero-bg.mp4`, `about.mp4`)
- **Résumé download:** `public/Gathpa_Narsimulu_Resume.pdf`

---

## 1. Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`):

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string (`mongodb+srv://...`) |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash of the owner login password |
| `SESSION_SECRET` | Random 32+ byte hex secret for signing JWT session cookies |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for image uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Generate `ADMIN_PASSWORD_HASH` and `SESSION_SECRET`

Run these commands in your terminal (replace `YOUR_STRONG_PASSWORD`):

```bash
node -e "console.log(require('bcryptjs').hashSync('YOUR_STRONG_PASSWORD', 12))"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the first output into `ADMIN_PASSWORD_HASH` (in `.env.local`, escape every `$` as `\$`, e.g. `ADMIN_PASSWORD_HASH="\$2b\$12\$..."` so Next.js does not expand `$` variables; on Vercel UI paste the unescaped `$2b$12$...` hash) and the second into `SESSION_SECRET` inside `.env.local`.

---

## 2. MongoDB Atlas Setup (Free M0)

1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas) and deploy an **M0** cluster.
2. Under **Database Access**, create a database user with **Read and write to any database** permissions.
3. Under **Network Access**, allow your current IP (or `0.0.0.0/0` for Vercel serverless functions).
4. Click **Connect → Drivers**, copy the connection string, replace `<password>`, include your database name (e.g. `/portfolio`), and set it as `MONGODB_URI` in `.env.local`.

---

## 3. Cloudinary Setup

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. From the **Programmable Media Dashboard**, copy **Cloud Name**, **API Key**, and **API Secret**.
3. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env.local`.

---

## 4. Seed the Database

Populate the `"content"` collection with the portfolio's default sections (safe to re-run — existing documents are **never** overwritten):

```bash
npm run seed
```

---

## 5. Using the Admin Panel

1. Navigate directly to `/admin` (it is `noindex`, excluded from `robots.txt` and `sitemap.xml`, and not linked from the public site).
2. Sign in with your owner password (rate-limited to 5 attempts per 15 minutes per IP).
3. Use the sidebar tabs to edit **Hero**, **About**, **Projects**, **Skills**, **Services**, **Education & Certs**, **Contact**, **SEO & Settings**, **Media Library**, and **Inbox** (if enabled).
4. Reorder lists by dragging (`⋮⋮`) or using the `↑` / `↓` buttons, toggle item visibility, drag-and-drop JPG/PNG/WebP images (up to 5 MB), or reset any section to its built-in defaults.
5. Click **Save changes** — MongoDB is updated and Next.js immediately revalidates the public page. Click **View site ↗** to preview live changes.

---

## 6. Deploy to Vercel

1. Push this repository to GitHub (confirm `.env.local` is ignored by git).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. In **Project Settings → Environment Variables**, add all 6 variables from `.env.local` (plus optional `NEXT_PUBLIC_SITE_URL` set to your production domain for `sitemap.xml`).
4. Deploy. After the first deploy, run `npm run seed` locally against your production `MONGODB_URI` if you haven't seeded it yet.
