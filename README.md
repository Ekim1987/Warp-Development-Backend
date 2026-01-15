# weather-app-backend

Simple Express + TypeScript API that proxies OpenWeather and returns a small, frontend-friendly payload.

## Prerequisites

- Node.js **18+** (Node 20+ recommended)
- An OpenWeather API key

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```bash
# Required
OPENWEATHER_API_KEY=your_key_here

# Optional (defaults to 3000)
PORT=3000
```

## Run

- **Dev (runs TypeScript directly):**

```bash
npm run dev
```

- **Production-style (builds to `dist/`, then runs Node):**

```bash
npm start
```

Notes:
- `npm run build` runs `tsc` and outputs compiled JS to `dist/`.
- `npm start` runs `node dist/index.js` and automatically builds first via `prestart`.

## API

### `GET /api/weather?city=CITY_NAME`

Example:

```bash
curl "http://localhost:3000/api/weather?city=London"
```

Response shape:

```json
{
  "city": "London",
  "temperatureC": 12.34,
  "condition": "Clouds",
  "description": "broken clouds",
  "iconUrl": "https://openweathermap.org/img/wn/04d@2x.png"
}
```

Common errors:
- `400` if `city` is missing/empty
- `404` if the city is not found
- `500` if `OPENWEATHER_API_KEY` is missing on the server
- `502` if the upstream weather service can’t be reached


