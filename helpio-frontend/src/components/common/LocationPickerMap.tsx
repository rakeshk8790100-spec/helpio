import { MapPin } from 'lucide-react';
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import type { Coordinates } from '@/common/CommonDto';
import 'leaflet/dist/leaflet.css';

interface Props {
  point: Coordinates;
  /** The map was dragged: the new centre, under the pin */
  onMove: (point: Coordinates) => void;
  height?: number;
}

/** ~11 cm precision, the same as the location hook and the database columns */
const round6 = (value: number) => Math.round(value * 1e6) / 1e6;

const ReportCentre = ({ onMove }: { onMove: Props['onMove'] }) => {
  useMapEvents({
    moveend: (event) => {
      const centre = event.target.getCenter();
      onMove({ latitude: round6(centre.lat), longitude: round6(centre.lng) });
    },
  });
  return null;
};

/**
 * Pick the exact spot: an OpenStreetMap view with a fixed pin in the middle; dragging the map moves the spot.
 * Only the customer sees this; pros see the area until they're hired.
 */
const LocationPickerMap = ({ point, onMove, height = 180 }: Props) => (
  <div className="relative overflow-hidden rounded-xl border border-slate-100" style={{ height }}>
    <MapContainer center={[point.latitude, point.longitude]} zoom={17} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ReportCentre onMove={onMove} />
    </MapContainer>
    {/* The pin's tip sits on the map's centre */}
    <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center">
      <span className="-translate-y-1/2 drop-shadow-md">
        <MapPin size={34} className="fill-indigo-600 text-white" strokeWidth={1.5} />
      </span>
    </div>
  </div>
);

export default LocationPickerMap;
