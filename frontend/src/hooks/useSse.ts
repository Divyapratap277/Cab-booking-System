import { useEffect, useRef } from 'react';
import { useDriverStore } from '../store/driverStore';
import type { RideRequestDto } from '../types/ride.types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:9090';

// EventSource does not support custom headers, so we rely on withCredentials
// to send the HttpOnly refresh-token cookie. The backend SSE endpoint sits
// behind ROLE_DRIVER security — the access token is passed as a query param
// because EventSource gives us no other way to attach it.
export function useSse(enabled: boolean) {
  const esRef = useRef<EventSource | null>(null);
  const setIncomingRequest = useDriverStore((s) => s.setIncomingRequest);

  useEffect(() => {
    if (!enabled) {
      esRef.current?.close();
      esRef.current = null;
      return;
    }

    const token = localStorage.getItem('accessToken');
    const url = `${BASE_URL}/driver/subscribe${token ? `?token=${token}` : ''}`;

    const es = new EventSource(url, { withCredentials: true });
    esRef.current = es;

    // Backend sends named events: event: rideRequest\ndata: {...}
    // onmessage only fires for unnamed events — must use addEventListener for named ones
    es.addEventListener('rideRequest', (event) => {
      try {
        const request = JSON.parse(event.data) as RideRequestDto;
        setIncomingRequest(request);
      } catch {
        // ignore malformed frames
      }
    });

    es.onerror = () => {
      if (es.readyState === EventSource.CLOSED) {
        esRef.current?.close();
        esRef.current = null;
      }
    };

    return () => {
      es.close();
      esRef.current = null;
    };
  }, [enabled, setIncomingRequest]);
}
