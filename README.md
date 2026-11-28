# Maharshi Dayanand Sneha Ashram

A responsive public website and administrator portal for the Ashram, built with React, Vite, Express, and MongoDB.

## Requirements

- Node.js 18 or newer
- MongoDB (local or hosted)
- npm

## Configure and run

1. Make sure MongoDB is running locally on `127.0.0.1:27017`. Local development defaults to that database and uses an ephemeral development JWT key, so no `.env` file is required.
2. From the project root, install both packages and seed the demo database:

   ```sh
   npm run install:all
   npm run seed
   ```

   The seed command adds sample programmes, events, impact figures, gallery items, and private example donation records without overwriting existing content. If no admin is present, it creates a superadmin. In development, when `ADMIN_PASSWORD` is omitted, the command generates and prints a one-time password; save it before closing the terminal. Production seeding requires an explicit `ADMIN_PASSWORD`.

   For a hosted database or custom local settings, copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, a long random `JWT_SECRET`, `CLIENT_ORIGIN`, and administrator details. Keep `.env` private.

3. Start both the API and website together from the project root:

   ```sh
   npm run dev
   ```

   Or use `npm run dev:api` and `npm run dev:web` in separate terminals.

   Visit `http://localhost:5173`; the API health endpoint is `http://localhost:5000/api/health`. To use another API URL, set `VITE_API_URL` in the frontend environment (for example, `http://localhost:5000/api`).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Express API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign administrator session tokens |
| `CLIENT_ORIGIN` | Allowed frontend origin(s), comma-separated |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Initial administrator used by `npm run seed`; an existing account is not reset |
| `INSTAGRAM_ACCESS_TOKEN` | Optional Instagram Graph API token; the curated admin-managed gallery is used if live feed retrieval is unavailable |
| `VITE_API_URL` | Optional frontend API base URL |

## Admin portal and data

Open `/admin/login` and sign in with the seeded administrator. Admin sessions use an HTTP-only cookie and expire after eight hours. There is no public account registration.

Administrators can manage events, programmes, volunteer enquiries, donation records, impact metrics, and curated social gallery items. Donation records are private; only records deliberately marked for the public aggregate contribute to the public total. This site does not process payments or collect payment card/bank details. Confirm donation instructions and organizational contact details with the Ashram before publishing them.

## Production deployment

- Deploy `backend/` and `frontend/` as separate services, or serve the built Vite `frontend/dist` behind a static host/CDN.
- Configure a managed MongoDB connection, a unique long random `JWT_SECRET`, the correct `CLIENT_ORIGIN`, and strong administrator credentials in the hosting provider’s secret manager.
- Set `NODE_ENV=production` for the API and use HTTPS so the secure admin cookie is enabled.
- Set `VITE_API_URL` to the deployed API base URL at frontend build time.
- If enabling Instagram, use an appropriately permissioned token and rotate it through deployment secrets. The public website uses curated gallery records when the API is not configured or available.
- Replace sample copy, imagery, impact figures, and contact placeholders with Ashram-approved information before launch. Verify image usage rights and provide meaningful alternative text where images convey information.

## Photo credits

The public website uses illustrative Indian education and community photos; they are not photos of the Ashram or its beneficiaries. Photo authors and license links are listed on the website at `/photo-credits`.

- “First-generation learner teaching children in her village” — Shreeja India, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- “Tamil Nadu school kids” — McKay Savage, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- “Anganwadi pre-school” — Pavanibhanuchandra, [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- “Children at a rural school provided with lunch, Uttar Pradesh” — Ajay Tallam, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- “Poombarai village women” — JVN5871, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## API overview

- Public: `GET /api/events`, `GET /api/events/:slug`, `GET /api/programs`, `GET /api/programs/:slug`, `GET /api/impact`, `GET /api/social-feed`, `POST /api/volunteers`
- Authentication: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- Protected administration: `/api/admin/dashboard`, and CRUD endpoints under `/api/admin/events`, `/programs`, `/volunteers`, `/donations`, `/impact`, and `/social-posts`
