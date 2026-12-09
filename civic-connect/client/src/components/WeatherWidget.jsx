import { useEffect, useState } from 'react';
import { CloudSun, Wind } from 'lucide-react';

export default function WeatherWidget({ lat, lng }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const latitude = lat ?? 30.3398;
  const longitude = lng ?? 76.3869;

  useEffect(() => {
    const controller = new AbortController();

    // Fetch is used here for a public third-party API. The main CivicConnect
    // backend continues to use the shared Axios client.
    const loadWeather = async () => {
      setLoading(true);
      setError('');

      try {
        const url = new URL('https://api.open-meteo.com/v1/forecast');
        url.search = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          current_weather: 'true',
        }).toString();

        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Weather service returned ${response.status}.`);
        }

        const data = await response.json();
        if (!data.current_weather) {
          throw new Error('Current weather data is unavailable.');
        }
        setWeather(data.current_weather);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError('Live weather is temporarily unavailable.');
          setWeather(null);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadWeather();
    return () => controller.abort();
  }, [latitude, longitude]);

  if (loading) {
    return <div role="status" style={{ fontSize: '0.85rem', color: '#64748b', margin: '5px 0' }}>
      Fetching live site weather...
    </div>;
  }

  if (error) {
    return <div role="status" style={{ fontSize: '0.85rem', color: '#64748b', margin: '5px 0' }}>
      {error}
    </div>;
  }

  return (
    <div style={{ padding: '10px 14px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', margin: '10px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0369a1' }}>
        <CloudSun size={22} />
        <div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Location Weather</div>
          <div style={{ fontSize: '1rem', fontWeight: 700 }}>{weather.temperature}°C</div>
        </div>
      </div>
      <div style={{ fontSize: '0.8rem', color: '#0369a1', display: 'flex', gap: '12px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Wind size={14} /> {weather.windspeed} km/h
        </span>
      </div>
    </div>
  );
}
