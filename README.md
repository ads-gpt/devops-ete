# devops-ete-notes

A small notes service. Node.js and Express serve a plain web page and a JSON API,
and notes are stored in MongoDB.

## Run locally

```
npm ci
npm run build
npm test
```

The server needs MongoDB (`MONGO_URL`, default `mongodb://localhost:27017/notes`).

## Run with Docker Compose

```
docker compose up -d --build
```

Open http://localhost:3000. The notes are kept in the `mongo-data` volume.

## API

| Method | Path | |
|---|---|---|
| GET | `/health` | database connectivity check |
| GET | `/api/notes` | list notes, newest first |
| POST | `/api/notes` | body `{"text": "..."}` |
| DELETE | `/api/notes/:id` | remove a note |
