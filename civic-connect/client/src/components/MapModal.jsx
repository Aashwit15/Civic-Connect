import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function MapModal({ lat, lng, address, title, onClose }) {
  const latitude = lat ?? 30.3398;
  const longitude = lng ?? 76.3869;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Complaint Location Pin (Patiala)</h3>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
        </div>
        <p style={{ marginBottom: '10px', color: '#475569', fontSize: '0.9rem' }}><strong>Address:</strong> {address || 'Patiala, Punjab'}</p>
        <div style={{ height: '350px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
          <MapContainer center={[latitude, longitude]} zoom={15} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[latitude, longitude]}>
              <Popup>{title || 'Incident Location'}</Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
