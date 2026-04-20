# Natours — Exciting tours for adventurous people 🌍

A full-stack tour booking web application built with Node.js, Express, MongoDB, and vanilla HTML/CSS/JS frontend.

## Features

- Browse all available tours
- View detailed tour pages with map, photos, and reviews
- User authentication (login / signup)
- Book tours via Stripe checkout
- User account management (update profile, change password)
- View your booked tours

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT (cookie-based) |
| Payments | Stripe |
| Maps | Mapbox GL JS |
| Frontend | Vanilla HTML, CSS, JavaScript |
| DevOps | Docker, Jenkins, AWS |

## Local Setup

```bash
# 1. Clone the repo
git clone https://github.com/HitikVachheta07/Natours-project.git
cd Natours-project

# 2. Install dependencies
npm install

# 3. Create config.env in the project root with:
NODE_ENV=development
PORT=7000
DATABASE=your_mongodb_connection_string
DATABASE_PASSWORD=your_db_password
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=90d
JWT_COOKIE_EXPIRES_IN=90
EMAIL_USERNAME=your_email_username
EMAIL_PASSWORD=your_email_password
EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=25
EMAIL_FROM=hello@natours.io
STRIPE_SECRET_KEY=your_stripe_secret_key
MAPBOX_TOKEN=your_mapbox_public_token

# 4. Start the server
npm start

# 5. Open http://127.0.0.1:7000
```

## Docker

```bash
docker build -t natours .
docker run -p 7000:7000 --env-file config.env natours
```

## Project Structure

```
FinalSection/
├── controllers/       # Route handlers
├── models/            # Mongoose models
├── routes/            # Express routers
├── public/
│   ├── html/          # Frontend HTML pages
│   ├── css/           # Stylesheets
│   ├── js/            # Client-side scripts
│   └── img/           # Images
├── utils/             # Helper utilities
├── views/             # Pug templates (legacy, not used)
├── app.js             # Express app setup
├── server.js          # Entry point
└── Dockerfile         # Docker config
```

## Environment Variables

> ⚠️ Never commit `config.env` — it is gitignored.

All secrets must be set as environment variables in production (AWS SSM, Jenkins credentials, or docker `--env-file`).

---

© 2026 Natours. Originally built by Jonas Schmedtmann. Modified by Hitik Vachheta. 
