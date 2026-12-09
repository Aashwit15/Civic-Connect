import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DEFAULT_CENTER = [30.3398, 76.3869];
const DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => { map.setView(center, 15); }, [center, map]);
  return null;
}
function LocationMarker({ position, setPosition }) {
  useMapEvents({ click(event) { setPosition(event.latlng); } });
  return position ? <Marker position={position} /> : null;
}

export default function MapPicker({ location, onLocationSelect }) {
  const initial = Number.isFinite(location?.latitude) && Number.isFinite(location?.longitude)
    ? { lat: location.latitude, lng: location.longitude } : null;
  const [position, setPosition] = useState(initial);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (Number.isFinite(location?.latitude) && Number.isFinite(location?.longitude)) {
      setPosition({ lat: location.latitude, lng: location.longitude });
    }
  }, [location?.latitude, location?.longitude]);

  const selectPosition = (next) => {
    setPosition(next);
    onLocationSelect(next);
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const response = await axios.get('https://nominatim.openstreetmap.org/search', {
        params: { format: 'json', q: `${searchQuery}, Patiala, Punjab`, limit: 1 },
        headers: { 'Accept-Language': 'en' },
      });
      if (response.data?.length) {
        selectPosition({ lat: Number(response.data[0].lat), lng: Number(response.data[0].lon) });
      } else {
        alert('Landmark not found. Try another search or click directly on the map.');
      }
    } catch {
      alert('Location search is temporarily unavailable. You can still select a point directly on the map.');
    } finally { setSearching(false); }
  };

  const center = position ? [position.lat, position.lng] : DEFAULT_CENTER;
  return (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        <input type="text" placeholder="Search landmark in Patiala..." value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') handleSearch(event); }}
          style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
        <button type="button" onClick={handleSearch} disabled={searching}
          style={{ padding: '8px 16px', background: '#0d9488', color: 'white', border: 0, borderRadius: '6px', fontWeight: 600 }}>
          {searching ? 'Locating...' : 'Find'}
        </button>
      </div>
      <div style={{ height: '220px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
        <MapContainer center={center} zoom={14} style={{ height: '100%', width: '100%' }}>
          <ChangeView center={center} />
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <LocationMarker position={position} setPosition={selectPosition} />
        </MapContainer>
      </div>
      <p style={{ fontSize: '0.8rem', color: position ? '#0f766e' : '#b45309', marginTop: '6px' }}>
        {position ? `Selected coordinates: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}` : 'Click the map or search for a landmark to select the complaint location.'}
      </p>
    </div>
  );
}
