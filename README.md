# MERN Real-Time Chat (Website)

A minimal, production-ready scaffold for a real-time chat **website** using:
- **MongoDB + Mongoose**
- **Express + Socket.io**
- **React (Vite) + socket.io-client**
- **JWT auth**
- Optional **Cloudinary** for media upload

## Quick Start

### 1) Backend
```bash
cd server
cp .env.example .env   # fill MONGO_URI, JWT_SECRET, CLIENT_ORIGIN
npm install
npm run dev
```

### 2) Frontend
```bash
cd ../client
cp .env.example .env   # set VITE_API_BASE and VITE_SOCKET_URL
npm install
npm run dev
```

Open the client at http://localhost:5173 and register a user.

## Notes
- CORS is restricted to CLIENT_ORIGIN in `.env`.
- Socket.io uses the same origin in `VITE_SOCKET_URL`.
- Media uploads default to data URLs in dev. Set `USE_CLOUDINARY=true` and Cloudinary creds to store files.
- This scaffold includes DM creation button (creates a personal DM for testing). Extend per your UX.
