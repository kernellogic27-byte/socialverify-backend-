# SocialVerify backend

A privacy-safe security-awareness simulation backend. It tracks campaign link clicks and completion of the awareness page only. It does not collect passwords, names, email addresses, phone numbers, IP addresses, or form contents.

## Run locally

1. Install Node.js.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000/api/health` to check the service.

## Render deployment

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- `BASE_URL`: your deployed Render service URL, for example `https://your-service.onrender.com`
- `FRONTEND_ORIGIN`: your frontend website's origin, if you want to restrict browser requests to that site

The included in-memory demo storage resets when the server restarts. Use a persistent database, authentication, rate limiting, and appropriate organizational approvals before production use.

## API

- `GET /api/health`
- `POST /api/campaigns` with `{ "platform": "WhatsApp" }` (also supports Facebook, TikTok, Instagram, X, Snapchat, Telegram, Google)
- `GET /api/campaigns`
- `GET /api/campaigns/:id`
- `POST /api/events/:id` with `{ "type": "click" }` or `{ "type": "demo" }`
- `GET /s/:id` opens the awareness simulation
