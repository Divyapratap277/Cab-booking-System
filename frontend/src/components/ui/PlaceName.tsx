import { useReverseGeocode } from '../../hooks/useReverseGeocode';

interface Props {
  lat: number;
  lng: number;
  fallback?: string;
}

// Resolves a lat/lng to a human-readable area name using Nominatim.
// Shows a subtle placeholder while loading. Results are cached module-wide.
export default function PlaceName({ lat, lng, fallback = '…' }: Props) {
  const label = useReverseGeocode(lat, lng);
  return <>{label || fallback}</>;
}
