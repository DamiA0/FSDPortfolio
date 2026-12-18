# Portfolio reviews API

A small Cloudflare Worker with a D1 database that stores client reviews for the portfolio.
Clients can only post through a personal one-time link, so nobody else can add reviews.

## Using it

1. Open `https://fsdportfolio.com/admin.html` and sign in with your admin key.
2. Choose the project, type the client's name and click **Make link**.
3. Copy the link (or click **Email it**) and send it to the client.
4. When they post, the review appears straight away on the project's review page
   and in the star ratings on the home page.

On the same admin page you can copy unused links again, withdraw them, or delete a review.

## Run locally

```
cd reviews-api
npm install
cp .dev.vars.example .dev.vars      # then put any long random string in ADMIN_KEY
npm run db:migrate:local
npm run dev                         # API on http://localhost:8787
```

Serve the portfolio on http://localhost:5177 and it uses the local API automatically.

## Deploy

```
npx wrangler d1 create portfolio-reviews-db   # first time only: copy the database_id into wrangler.jsonc
npm run db:migrate:remote
npx wrangler secret put ADMIN_KEY             # first time only
npm run deploy
```

The API is served at `https://reviews-api.fsdportfolio.com`. The portfolio reads that address from
`reviewsApi` in `data.js`.

## Adding a project

Give the project an `id` in `data.js` (for example `id: "my-new-site"`). It then appears on the
admin page and gets its own review page at `review.html?p=my-new-site`. Nothing changes in the API.
