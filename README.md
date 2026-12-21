# Hariom Phulre — Portfolio

A lightweight, dark portfolio built with **React + Vite + TypeScript**, an **Express + TypeScript** API, **PostgreSQL**, **Redis**, Docker Compose, and Nginx.

The opening scene is scroll-driven: the centered portrait and introduction transform into a compact left-portrait/right-profile layout on the first scroll, while the navigation appears. The hero then releases into the normal page, where section reveals and restrained parallax add depth without loading animation libraries. The profile, project, awards, and links are rendered in the initial static bundle; scrolling only animates presentation and does not trigger network requests.

The public portfolio is compiled into static files. A visitor does not need to wait for the API, PostgreSQL, or Redis to render the profile and project content. The frontend container can start independently; Nginx resolves the API container dynamically when a contact request is made. The API is used only for the contact form.

## Project structure

```text
hariom-portfolio/
├── frontend/                 # React + Vite UI and container Nginx
│   ├── public/                # favicon and optional profile image
│   └── src/
│       ├── components/        # Hero, header, sections, cards, contact form
│       ├── data/portfolio.ts  # Edit your profile, projects, awards and links
│       ├── hooks/             # IntersectionObserver reveal animation
│       └── lib/               # API client
├── backend/                  # Express + TypeScript API
│   ├── migrations/            # PostgreSQL schema
│   └── src/
│       ├── config/            # Environment, PostgreSQL, Redis
│       ├── middleware/        # Error handling
│       └── routes/            # Contact endpoint
├── infra/nginx/               # Example VPS host-level Nginx vhost
├── .github/workflows/         # GHCR build + VPS deployment
├── docker-compose.yml
└── .env.example
```

## 1. Personalise the content

### Project screenshots

Place screenshots in `frontend/public/images/projects/<project-name>/`. The same
layout is also supported under `frontend/public/images/hackathons/`, which takes
priority for matching folder names. Folder names match the repository or project
name after punctuation and case are removed. Set `imageFolder` in the project
entry in `frontend/src/data/portfolio.ts` when the folder has a different name.
The gallery uses up to five distinct images per folder in filename order.

The frontend generates `project-images.json` during the build. The API caches
the manifest in Redis for 30 seconds and falls back to a local cache if Redis is
unavailable. Docker Compose supplies the frontend manifest URL. For another
deployment, set `PROJECT_IMAGES_MANIFEST_URL` to the URL of that file and rebuild
the frontend when screenshots change. Local development discovers files on demand.

The main content is centralised in `frontend/src/data/portfolio.ts`.

- Update `profile` for your headline, summary, education and location.
- Add your own image at `frontend/public/images/profile.webp`, then set `photoSrc` to `/images/profile.webp`. Use a square WebP image and aim for less than 150 KB. The supplied reference screenshot is not used as your portrait.
- Add project cards to `projects`. Keep descriptions to one or two sentences and add public demo/source URLs only when ready.
- Add verified contest ranks, hackathon results, and community roles to `achievements`.
- Profile links are prefilled in `profileLinks` with your LinkedIn, GitHub, LeetCode, Codeforces, CodeChef, and HackerRank URLs.
- `contactDetails.phoneNumber` is configured as `+917987164810`; the Call shortcut uses `tel:` and WhatsApp uses `https://wa.me/917987164810`. Change the value in `frontend/src/data/portfolio.ts` if your number changes.
- Your resume is included at `frontend/public/files/HariomPhulre_Resume.pdf` and linked through `contactDetails.resumeHref` (`/files/HariomPhulre_Resume.pdf`). Replace the file at the same path when you update your resume.

The current file includes the Signal-X project and starter profile copy. Replace or expand these details with the final public information before sharing the website with recruiters.

## 2. Local development

Requirements: Node.js 26+, npm, and Docker Compose.

```bash
cp .env.example .env
```

Set a development password in `.env`. Start PostgreSQL and Redis:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d postgres redis
```

Install the two applications:

```bash
npm install --prefix backend
npm install --prefix frontend
```

Build the API once and apply all database migrations before starting the servers:

```bash
npm run build --prefix backend
npm run migrate --prefix backend
```

Start both the API and frontend together from the repository root:

```bash
npm run dev
```

The same launcher is available as `npm run dev` from `frontend/` for people who open that folder as their workspace.

Open `http://localhost:5173`. The dev command starts the API on `127.0.0.1:4000` and Vite proxies `/api` to it. The API remains available in development if PostgreSQL or Redis are still starting; start those services with the Compose command above to enable durable database and Redis caching.

The API stores contact messages and coding-profile stats in PostgreSQL, with coding stats also cached in Redis. It does not currently send email notifications; see **Contact messages** below for how to inspect them. Run `npm install` in each app directory before deployment; once the registry is reachable, commit the generated `package-lock.json` files so subsequent installs can be fully lockfile-pinned.

## 3. Run the complete stack with Docker

Make sure `.env` has a strong `POSTGRES_PASSWORD` and a matching `DB_PASSWORD`. The compose file uses the same password for PostgreSQL and the backend connection.

For a local container run:

```bash
docker compose build backend frontend
docker compose up -d postgres redis
docker compose run --rm backend node dist/migrate.js
docker compose up -d backend frontend
```

The site is available at `http://127.0.0.1:8080`. The frontend container's Nginx serves the static site and proxies `/api/*` to Express. In production, PostgreSQL and Redis are not published to the host and live on an internal Docker network. The optional `docker-compose.dev.yml` exposes them only on loopback for local development.

Useful commands:

```bash
docker compose ps
docker compose logs -f frontend backend
docker compose logs -f postgres redis
docker compose restart frontend backend
```

## 4. VPS deployment with host Nginx

This setup keeps your existing host-level Nginx and TLS certificates. The Nginx container binds only to `127.0.0.1:8080`; it is not directly exposed to the internet.

1. Clone this repository on the VPS, for example to `/opt/hariom-portfolio`.
2. Create `/opt/hariom-portfolio/.env` from `.env.example` and set a long random `POSTGRES_PASSWORD` and the same `DB_PASSWORD`.
3. Set `IMAGE_PREFIX` to the lowercase GHCR namespace for this repository, e.g. `ghcr.io/hariomphulre/hariom-portfolio`.
4. Log in to GHCR on the VPS with a token that has `read:packages` permission.
5. Start the database and cache, migrate, then start the application:

```bash
cd /opt/hariom-portfolio
docker compose up -d postgres redis
docker compose pull
docker compose run --rm backend node dist/migrate.js
docker compose up -d --remove-orphans
```

6. Copy `infra/nginx/host-site.example.conf` into your host Nginx sites configuration. Replace `portfolio.example.com` with your domain, then enable and reload the site. Obtain/attach TLS using your existing Certbot workflow.

The host Nginx configuration overwrites `X-Forwarded-For` with its observed remote address instead of preserving a client-supplied value. The container Nginx passes that value through and Express trusts only its immediate proxy hop. Keep the published `8080` binding on loopback; do not change it to `0.0.0.0` unless you deliberately want direct public access.

## 5. GitHub Actions deployment

The workflow at `.github/workflows/deploy.yml` builds the frontend and backend images, pushes them to GHCR, then connects to the VPS over SSH to pull, migrate, and restart the Compose stack.

Add these repository Actions secrets:

| Secret | Value |
|---|---|
| `VPS_HOST` | VPS IP or hostname |
| `VPS_USER` | SSH deployment user |
| `VPS_SSH_KEY` | Private SSH key for that user |
| `VPS_PORT` | SSH port; optional, defaults to `2222` |
| `DEPLOY_PATH` | Absolute path to the cloned repository on the VPS |
| `GHCR_USERNAME` | GitHub username used for registry login |
| `GHCR_TOKEN` | Fine-grained/classic token with `read:packages` |

The workflow uses `GITHUB_TOKEN` to publish images. The VPS token is used only to pull private images. Ensure the deployment user can run Docker commands, the VPS can `git pull` the repository from `origin`, and the repository has permission to publish packages. For a private repository, configure a read-only deploy key on the VPS.

A push to `main` triggers deployment. `workflow_dispatch` allows a manual run.

## 6. Contact messages

`POST /api/v1/contact` validates the request, checks a honeypot, limits each visitor to five submissions per ten minutes using Redis, and stores accepted messages in PostgreSQL. No public endpoint exposes stored messages.

To inspect submissions on the VPS:

```bash
docker compose exec postgres sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT id, name, email, message, created_at FROM contact_messages ORDER BY created_at DESC;"'
```

The database contains names, email addresses, message text and the submitting IP address. Restrict shell/database access and decide a retention period before collecting real messages. Add an authenticated admin flow or an email notification provider before relying on it for a high-volume contact workflow.

## Performance and accessibility choices

- Static-first rendering: profile and project copy are part of the Vite build; no API round trip is needed to show them.
- No animation framework, icon framework, remote font, analytics script, or third-party embed.
- Small CSS/JS surface and content-hashed assets with long-lived Nginx cache headers.
- Nginx security headers are included consistently on HTML, static asset, and API routes.
- CSS reveal transitions use `IntersectionObserver`; the content itself is already in the document.
- Subtle hero parallax is driven by one passive scroll listener scheduled through `requestAnimationFrame`.
- `prefers-reduced-motion` disables movement and transitions.
- Responsive layouts are included for mobile and tablet widths.
- Contact API has input validation, a honeypot, Redis rate limiting, Helmet headers, small body limits, structured logs, and graceful shutdown.

## Before making it public

- Replace the sample Signal-X summary with the wording you want recruiters to see.
- Add your real profile photo and working public links.
- Add verified project outcomes, hackathon results, coding profiles, and a resume link.
- Decide whether you want contact messages stored in Postgres, emailed to you, or both.
- Configure your domain, HTTPS, backups for `postgres_data`, and a retention/deletion process for contact data.

## Updated opening hero and scroll motion

The opening profile now follows a two-stage layout inspired by the supplied `nlohmann.me` reference:

1. **Initial view:** centered 280px portrait, ten profile/contact shortcuts arranged in a compact 400px orbit frame, name, role, and a short introduction. The charcoal canvas is flat (`#262626`) with a soft lavender portrait field (`#A89AF0`); there are no center rings, orbit tracks, or ambient radial gradients.
2. **Shortcut hover:** each profile icon starts as an individual muted grey glyph with no visible button plate. Hover or keyboard focus reveals a 54px circular button using that service's brand color, a crisp white icon with a restrained white glow, and a compact white tooltip attached by a triangular pointer. The disk stays sharp; there is no oversized colored halo. Shortcuts use inline SVG marks, so no icon font, third-party request, or icon package is added.
3. **First scroll:** the portrait moves to the left and scales down; the name, role, education, and interests move to the right. The fixed navigation slides into view at the beginning of this transition. The orbit fades away after the profile layout opens.
4. **Further scroll:** the profile stage releases into the regular page sections. Section headings and selected cards use small parallax offsets, while `IntersectionObserver` reveals the content as it approaches the viewport.

The effect is implemented without GSAP, Framer Motion, animation images, or remote assets. `Hero.tsx` updates a handful of CSS custom properties in one `requestAnimationFrame` callback. `useParallax.ts` only updates elements near the viewport, and `prefers-reduced-motion` disables parallax for users who request reduced motion.

### Files to customize

- `frontend/src/data/portfolio.ts` — identity, education, project entries, profile links, contact email, optional phone/resume details, achievements, and focus areas.
- `frontend/src/components/ProfileOrbit.tsx` and `BrandIcon.tsx` — circular contact shortcut layout and lightweight inline service icons.
- `frontend/public/images/profile.webp` — add your optimized portrait and set `profile.photoSrc` to `/images/profile.webp`.
- `frontend/src/styles.css` — colors, spacing, responsive breakpoints, hover states, and motion tuning.

For best first-load performance, keep the portrait as a compressed WebP/AVIF image (ideally under 150 KB). The current initial avatar is an initials fallback until a portrait is supplied.
