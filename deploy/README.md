# Deployment

This project builds with Vite + TanStack Start + Nitro (`npm run build`).
Static public assets live in `public/`, images in `assets/`, server functions in `backend/`, and frontend feature modules in `frontend/`.

## Production checklist
- Set `ADMIN_PASSWORD` (8+ chars) and optionally `ADMIN_SESSION_SECRET` in the environment or `.env` (`npm start` reads `.env`).
- Serve over HTTPS (the admin cookie is `Secure` when `NODE_ENV=production`).
- Run a single process with a persistent, writable `DB_PATH`, and back that file up.
