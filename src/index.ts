import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const API_KEY = process.env.OPENWEATHER_API_KEY;
const API_KEY_SUFFIX = API_KEY ? API_KEY.slice(-4) : '';

// Middleware to parse JSON
app.use(express.json());

// Enable CORS for all routes
app.use(cors());

app.get('/', (_req: Request, res: Response) => {
  res.send('Express app is running!');
});

app.get('/api/weather', async (req: Request, res: Response) => {
  const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';

  if (!city) {
    return res.status(400).json({ message: 'Enter a city name to search.' });
  }

  if (!API_KEY) {
    return res.status(500).json({ message: 'Server is missing OPENWEATHER_API_KEY.' });
  }

  const url = new URL('https://api.openweathermap.org/data/2.5/weather');
  url.searchParams.set('q', city);
  url.searchParams.set('appid', API_KEY);
  url.searchParams.set('units', 'metric');

  try {
    const upstream = await fetch(url, { headers: { Accept: 'application/json' } });
    const data: any = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      if (upstream.status === 404) {
        return res.status(404).json({ message: 'City not found. Check spelling and try again.' });
      }
      if (upstream.status === 401) {
        return res.status(401).json({
          message:
            'OpenWeather rejected the API key (401). Double-check the key value, and note new keys can take time to activate.',
        });
      }

      const msg =
        typeof data?.message === 'string' && data.message.trim()
          ? data.message
          : 'Weather service error.';

      return res.status(upstream.status).json({ message: msg });
    }

    const icon = data?.weather?.[0]?.icon;
    const iconUrl = icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : '';

    return res.json({
      city: data?.name ?? city,
      temperatureC: data?.main?.temp ?? 0,
      condition: data?.weather?.[0]?.main ?? 'Unknown',
      description: data?.weather?.[0]?.description ?? '',
      iconUrl,
    });
  } catch {
    return res.status(502).json({ message: 'Unable to reach weather service. Try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`API proxy listening on http://localhost:${PORT}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(
      `OPENWEATHER_API_KEY loaded: ${Boolean(API_KEY)}${API_KEY_SUFFIX ? ` (…${API_KEY_SUFFIX})` : ''}`,
    );
  }
});