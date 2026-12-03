# Dealzy Node.js + Express + MongoDB backend

Compatible with the uploaded Dealzy frontend's API contract:
- `GET /api/products` — public product list
- `POST /api/products` — create product (admin JWT required)
- `PUT /api/products/:id` — update product (admin JWT required)
- `DELETE /api/products/:id` — delete product (admin JWT required)
- `POST /api/auth/login` — returns `{ token, user }`
- `GET /api/health` — API/database health check

## 1. Requirements
- Node.js 18+
- MongoDB Atlas database (or local MongoDB)

## 2. Install and configure
```bash
npm install
cp .env.example .env
```
Edit `.env` and set:
- `MONGODB_URI`: your MongoDB connection string
- `JWT_SECRET`: a random secret of at least 32 characters
- `ADMIN_USERNAME` and `ADMIN_PASSWORD`: your admin login
- `CORS_ORIGINS`: comma-separated frontend origins

The initial admin is created automatically on first startup. The example credentials are `Admin` / `Admin12-` to match the supplied frontend demo. Change the password before deploying publicly. Existing admin passwords are not overwritten on later restarts.

## 3. Run locally
```bash
npm run dev
```
API runs at `http://localhost:5000`. Test `http://localhost:5000/api/health`.

## 4. Connect the frontend
In the frontend `api.js`, set:
```js
const API_BASE_URL = "http://localhost:5000/api";
```
For deployment, use your Render service URL, e.g. `https://your-service.onrender.com/api`.

**Important frontend authentication change:** The admin product write requests must send the login token. In the `request()` function in `api.js`, include this header:
```js
const token = sessionStorage.getItem("dealzy_admin_token");
headers: {
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  ...(options.headers || {})
}
```
The backend deliberately protects product creation, updates, and deletion. Do not remove this authorization header.

## 5. Deploy on Render
1. Push this folder to a GitHub repository.
2. Create a Render **Web Service** from that repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add the environment variables from `.env` in Render's Environment settings.
6. Set `CORS_ORIGINS` to the exact deployed frontend origin, e.g. `https://your-site.netlify.app` (no trailing slash).
7. Deploy and verify `/api/health`.

Do not upload `.env` or commit database credentials to GitHub.

## Security
- Passwords are hashed with bcrypt before storage.
- Login returns a signed JWT; product write routes validate it.
- Login attempts are rate limited.
- Helmet security headers, input validation, CORS allow-list and JSON size limit are enabled.
- The public frontend may read the catalogue, but only authenticated admins can change it.
- This is a product catalogue/admin API, not a complete checkout/payment/order system.
