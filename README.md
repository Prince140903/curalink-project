# Curalink MVP (MERN + Hugging Face)

Curalink is a 1-day hackathon MVP for AI-assisted medical research.

## What it does

- Takes Disease (required), Query (required), and Location (optional)
- Expands the query and fetches live data from:
  - PubMed
  - ClinicalTrials.gov
- Ranks by simple relevance + recency
- Keeps top 5-8 results
- Sends evidence to Hugging Face `mistralai/Mistral-7B-Instruct`
- Returns structured response:
  1. Overview
  2. Key Research Insights
  3. Clinical Trials
  4. Sources
- Displays output in a React UI inspired by the provided design

## Folder structure

- `client/` React + Vite + TypeScript frontend
- `server/` Express + TypeScript backend

## Environment setup

1. Create server env file:

- Copy `server/.env.example` to `server/.env`
- Set `HUGGINGFACE_API_KEY`
- Set `MONGODB_URI` (local MongoDB recommended)

2. Create client env file:

- Copy `client/.env.example` to `client/.env`

## Install

Run from repository root:

```bash
npm install
```

## Run locally

Terminal 1 (backend):

```bash
npm run dev:server
```

Terminal 2 (frontend):

```bash
npm run dev:client
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000

## API

### `POST /api/query`

Request:

```json
{
  "disease": "Parkinson's disease",
  "query": "deep brain stimulation",
  "location": "Toronto, Canada"
}
```

Response:

```json
{
  "answer": "1. Overview ...",
  "sources": [
    {
      "title": "...",
      "source": "PubMed",
      "url": "https://...",
      "year": 2024
    }
  ],
  "rawData": [
    {
      "id": "...",
      "title": "...",
      "summary": "...",
      "year": 2024,
      "source": "ClinicalTrials.gov",
      "url": "https://..."
    }
  ]
}
```

## Notes

- No auth flow implemented (UI buttons only)
- MongoDB is used for query history snapshots
- If Hugging Face is unavailable, backend returns a deterministic fallback summary
- Upstream API fetches are limited to max 10 records each
