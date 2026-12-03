# Dealzy frontend

Responsive ecommerce storefront + browser admin panel.

## Files
- `index.html`, `style.css`, `app.js` — storefront with 4-slide auto hero, 2-column product grid with 16 demo items (8 rows when all items are shown), search, category filter and bag counter.
- `login.html`, `login.js` — admin login.
- `admin.html`, `admin.css`, `admin.js` — add, edit and delete products.
- `api.js` — API integration and local demo fallback.

## Run
Open `index.html` with a local static server (recommended: VS Code Live Server), or deploy this folder to Render Static Sites, Netlify, or another static host.

## Connect your Render backend
Open `api.js` and replace:
`https://YOUR-RENDER-SERVICE.onrender.com/api`
with your deployed backend API base URL, e.g. `https://dealzy-api.onrender.com/api`.

Expected backend routes:
- `GET /products` → array of products or `{ "products": [...] }`
- `POST /products` → create product; JSON body: `{name, category, price, oldPrice, badge, image}`
- `PUT /products/:id` → update product
- `DELETE /products/:id` → delete product
- `POST /auth/login` → `{ "token": "...", "user": {"username":"Admin"} }`

Enable CORS on your backend for the deployed frontend origin. The frontend sends JSON requests. Adjust the route paths and payload mapping in `api.js` if your backend uses a different contract.

## Demo login
Username: `Admin`
Password: `Admin12-`

When the API URL is still the placeholder or API calls fail, demo products and changes are stored in this browser's localStorage. This is a frontend demo fallback, not shared database storage.

## Important security note
The demo login is intentionally client-side for preview only. Do not use hard-coded credentials or client-side authentication in production. Implement password hashing, session/token validation, authorization middleware, and protected product routes on your backend. Never expose admin secrets in frontend JavaScript.
