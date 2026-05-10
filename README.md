# Traveloop

Traveloop is a full-stack travel planning platform where users can build trips, design itineraries, manage budgets and packing, discover cities/activities, and share travel content with a community feed.

## Tech Stack

- Client: React, Vite, React Router, Tailwind CSS, Radix UI, Recharts
- Server: Node.js, Express, Prisma ORM, PostgreSQL
- Auth: JWT
- Media: Cloudinary
- Email: Brevo
- AI: Google Gemini API (chat assistant)
- PDF Export: Puppeteer

## Monorepo Structure

- `client/` - frontend app
- `server/` - backend API + Prisma schema/migrations/seed

## Core Features

- Authentication and profile management
- Trip lifecycle: create, edit, itinerary builder, trip detail
- Itinerary timeline + calendar
- Budget breakdown and analytics
- Packing checklist and notes
- City discovery + city detail weather
- Activity catalog and assignment to stops
- Community posts, likes, comments, threaded replies
- Follow/follower system and traveler profiles
- Public trip sharing page
- Admin dashboards for users/cities/activities/community
- PDF export for trip data
- AI travel assistant via Gemini

## Prerequisites

- Node.js 18+ (Node 20+ recommended)
- npm
- PostgreSQL

## Environment Variables

Create `server/.env` from `server/.env.example` and set values:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `PORT`
- `NODE_ENV`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `BREVO_API_KEY`
- `BREVO_SENDER_EMAIL`
- `BREVO_SENDER_NAME`
- `APP_URL`
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (optional, default recommended: `gemini-2.0-flash`)

## Installation

From repo root:

```bash
cd client
npm install

cd ../server
npm install
```

## Database Setup

```bash
cd server
npm run db:migrate
npm run db:seed
```

Optional:

```bash
npm run db:studio
```

## Run Locally

Start backend:

```bash
cd server
npm run dev
```

Start frontend:

```bash
cd client
npm run dev
```

Default URLs:

- Client: `http://localhost:5173`
- API: `http://localhost:3000/api`

## Build

Client production build:

```bash
cd client
npm run build
```

Server production start:

```bash
cd server
npm run start
```

## API Overview

Base URL: `/api`

- Auth: `/auth`
- Users/profile: `/users`
- Trips: `/trips`
- Stops: `/trips/:tripId/stops`
- Budget: `/trips/:tripId/budget`
- Packing: `/trips/:tripId/packing`
- Notes: `/trips/:tripId/notes`
- Activities: `/activities`, `/stops/:stopId/activities`
- Cities: `/cities`
- Community: `/community`
- Admin: `/admin`
- Upload: `/upload`
- Chat: `/chat`
- Health: `/health`

## Community Notes

- Comments support nested replies and likes.
- Followers/following data is available via:
  - `/community/users/:userId/followers`
  - `/community/users/:userId/following`
  - `/community/users/:userId/profile`

## Gemini Chat Notes

- Server reads key from `GEMINI_API_KEY` (fallback `GOOGLE_API_KEY`).
- If chat fails:
  - verify key exists in `server/.env`
  - restart server
  - verify Gemini model/quota in Google AI Studio

## Troubleshooting

- `404` on API routes:
  - ensure backend is running on port `3000`
  - ensure frontend uses `VITE_API_URL=http://localhost:3000/api` (or default)
- Auth issues:
  - clear `localStorage` token/user and login again
- Prisma errors:
  - run migrations and verify schema is in sync
- Upload issues:
  - verify Cloudinary keys and file size limits
- PDF export issues:
  - ensure Puppeteer dependencies install correctly on your OS

## Scripts Reference

### Client

- `npm run dev`
- `npm run build`
- `npm run preview`

### Server

- `npm run dev`
- `npm run start`
- `npm run db:migrate`
- `npm run db:seed`
- `npm run db:studio`

## Security Notes

- Never commit real API keys/secrets.
- Rotate secrets immediately if exposed.
- Keep `JWT_SECRET` strong and unique in production.

