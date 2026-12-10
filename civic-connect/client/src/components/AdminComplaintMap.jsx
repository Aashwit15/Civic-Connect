import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useMemo } from 'react';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

function FitBounds({ locations }) {
  const map = useMap();
  useEffect(() => {
    if (locations.length === 1) map.setView(locations[0], 15);
    else if (locations.length > 1) map.fitBounds(locations, { padding: [28, 28], maxZoom: 15 });
  }, [locations, map]);
  return null;
}

const pin = L.icon({ iconUrl: markerIcon, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = pin;

export default function AdminComplaintMap({ complaints = [] }) {
  const located = useMemo(
    () =>
      complaints.filter(
        (item) =>
          Number.isFinite(Number(item.location?.latitude)) &&
          Number.isFinite(Number(item.location?.longitude))
      ),
    [complaints]
  );

  const positions = useMemo(
    () => located.map((item) => [Number(item.location.latitude), Number(item.location.longitude)]),
    [located]
  );

  const center = positions.length ? positions[0] : [30.3398, 76.3869];

  return (
    <div style={{ height: 420, width: '100%', borderRadius: 10, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
        <FitBounds locations={positions} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {located.map((item) => (
          <Marker key={item._id} position={[Number(item.location.latitude), Number(item.location.longitude)]}>
            <Popup>
              <strong>{item.title}</strong><br />
              {item.category} · {item.status}<br />
              {item.location.address}<br />
              {item.assignedOfficer?.name ? `Officer: ${item.assignedOfficer.name}` : 'Unassigned'}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {located.length === 0 && (
        <p style={{ padding: 8, color: '#64748b' }}>No complaint coordinates are available yet.</p>
      )}
    </div>
  );
}