import { useState, useEffect, useRef } from 'react';

const cache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();

async function fetchPlaceName(lat: number, lng: number): Promise<string> {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;

  if (cache.has(key)) return cache.get(key)!;

  if (inFlight.has(key)) return inFlight.get(key)!;

  const promise = fetch(

    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=20`,
    { headers: { 'Accept-Language': 'en' } },
  )
    .then((r) => r.json())
    .then((d) => {
    
      const parts = (d.display_name ?? '')
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => s && !/^\d{4,6}$/.test(s) && s !== 'India');
      const label = parts.length >= 2
        ? parts.slice(0, 3).join(', ')
        : (parts[0] ?? key);
      cache.set(key, label);
      inFlight.delete(key);
      return label;
    })
    .catch(() => {
      cache.set(key, key);
      inFlight.delete(key);
      return key;
    });

  inFlight.set(key, promise);
  return promise;
}

export function useReverseGeocode(lat: number | null, lng: number | null) {
  const [label, setLabel] = useState<string>('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (lat == null || lng == null) { setLabel(''); return; }
    const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    if (cache.has(key)) { setLabel(cache.get(key)!); return; }
    setLabel('');
    fetchPlaceName(lat, lng).then((name) => {
      if (mounted.current) setLabel(name);
    });
  }, [lat, lng]);

  return label;
}
