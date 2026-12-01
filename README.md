# Gather — Visitor Photo Slideshow

Gather is a small, self-hosted web app for collecting visitor photos and showing them on a shared screen. A visitor enters their name, grants explicit display consent, and uploads 1–10 photos. New photos appear on the submission page and full-screen display immediately after upload. Reusing the same normalized name brings back earlier photos.

## Tech stack

Node.js 20+ built-in HTTP server, vanilla HTML/CSS/JavaScript, and JSON metadata plus image files on disk. No dependencies or external API keys are needed. The font stylesheet uses Google Fonts when available; the app falls back to system fonts.

## Run locally

```sh
cp .env.example .env
npm start
```

Open <http://localhost:3000> for uploads and the wall, or <http://localhost:3000/display.html> on a TV or computer. Configure `PORT` and `DATA_DIR` with environment variables. Keep the `data/` directory on persistent storage when deploying; ephemeral serverless filesystems will lose uploads. Put the app behind HTTPS before use on a public network.

## Privacy and operations

The wall and display are public to anyone with network access. Consent is required before upload. There is no authentication, deletion console, retention timer, or protection against someone claiming another visitor’s name; use only in a trusted private event network and reset `data/` after the event. Do not place sensitive photos here. See [ASSUMPTIONS.md](ASSUMPTIONS.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

## Validation and tests

Run `npm test` for automated checks of consent, identity matching, file validation, concurrent submissions, and safe routes. See [TEST_PLAN.md](TEST_PLAN.md) for the remaining browser/display checklist.

Only JPEG, PNG, and WebP uploads are accepted; each photo is limited to 8 MB, with at most 10 photos per request. The server validates content type and base64 payload, and generates safe random filenames. Manual checks and outcomes are recorded in [TEST_PLAN.md](TEST_PLAN.md). Run `npm test` for the server-side test suite.

## Deployment

Deploy to a persistent Node.js host, configure a persistent `DATA_DIR`, set `PORT` if required, and use HTTPS. No deployed instance is configured yet.
