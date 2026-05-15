# OLAI

OLAI is a Netlify-ready AI assistant starter. It includes a polished web interface plus serverless functions for chat, coding help, image generation, and video generation.

## What is included

- `index.html`, `styles.css`, and `app.js` for the OLAI web app.
- `netlify/functions/ai.js` for text and coding requests.
- `netlify/functions/image.js` for image generation.
- `netlify/functions/video.js` for video generation jobs.
- `netlify.toml` so GitHub can connect directly to Netlify.
- `scripts/verify.mjs` so Netlify has a simple build check.

## Run locally

For the static interface:

```bash
npm start
```

For local API functions, install the Netlify CLI and run:

```bash
npm run dev
```

Create a `.env` file for local testing:

```bash
OPENAI_API_KEY=your_key_here
```

Do not commit `.env` to GitHub.

## Deploy with GitHub and Netlify

1. Create a new GitHub repository.
2. Upload or push these files to that repository.
3. In Netlify, choose **Add new site > Import an existing project**.
4. Pick your GitHub repository.
5. Netlify should read `netlify.toml` automatically.
6. Add this environment variable in Netlify:

```bash
OPENAI_API_KEY=your_key_here
```

7. Deploy the site.

## Notes

This project is a strong starter, not a magical unlimited AI by itself. The real ability comes from the models and APIs connected behind it. You can upgrade OLAI over time with accounts, saved chats, file uploads, voice, image editing, video polling, payments, and admin controls.
