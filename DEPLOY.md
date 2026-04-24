# Deploy Salon Studio

This project can now be deployed as a single service.

## Easiest option

Use a platform that supports Docker, such as Render, Railway, or Fly.io.

## What gets deployed

- Express API
- Built React frontend
- In-memory fallback mode when `DATABASE_URL` is not set

That means the site can go live even before a database is connected.

## Required files

- `Dockerfile`

## Deploy steps

1. Push this project to GitHub.
2. Create a new web service on Render or Railway.
3. Point it to your GitHub repo.
4. Choose Docker deployment.
5. Deploy.

## Environment variables

Optional:

- `DATABASE_URL`

If `DATABASE_URL` is not provided, the app still runs using the in-memory fallback.

## Result

After deploy, the platform gives you a permanent URL such as:

- `https://your-app.onrender.com`
- `https://your-app.up.railway.app`
