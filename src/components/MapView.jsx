import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CAT_COLORS = {
  jalan: '#e63946',
  lampu_trafik: '#f4a261',
  papan_tanda: '#2a9d8f',
  lain: '#457b9d',
};

const CAT_ICONS = {
  jalan: '🛣️',
  lampu_trafik: '🚦',
  papan_tanda: '🪧',
  lain: '⚠️',
};

const STATUS_LABELS = {
  pending: 'Menunggu',
  dalam_proses: 'Dalam Proses',
  selesai: 'Selesai',
};

function createMarkerIcon(category, status) {
  const color = status === 'selesai' ? '#6c757d' : (CAT_COLORS[category] || '#457b9d');
  const icon = CAT_ICONS[category] || '⚠️';

  return L.divIcon({
    className: '',
    html: `
      <div style="
        width: 36px; height: 36px;
        background: ${color};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex; align-items: center; justify-content: center;
      ">
        <span style="transform: rotate(45deg); font-size: 16px; line-height: 1;">${icon}</span>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
}

function UserLocationMarker({ location }) {
  if (!location) return null;
  const icon = L.divIcon({
    className: '',
    html: `
      <div style="
        width: 16px; height: 16px;
        background: #4285f4;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 0 0 4px rgba(66,133,244,0.3);
      "></div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

  return <Marker position={[location.lat, location.lng]} icon={icon} />;
}

function FlyToLocation({ location, zoom = 15 }) {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.flyTo([location.lat, location.lng], zoom, { duration: 1.5 });
    }
  }, [location, zoom, map]);
  return null;
}

export default function MapView({ reports, onMarkerClick, userLocation, flyTo, flyToZoom }) {
  // Malaysia center — fallback kalau GPS tak dapat
  const center = [4.2105, 108.9758];

  return (
    <MapContainer
      center={center}
      zoom={6}
      zoomControl={true}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {flyTo && <FlyToLocation location={flyTo} zoom={flyToZoom || 15} />}
      <UserLocationMarker location={userLocation} />

      {reports.map((report) => (
        <Marker
          key={report.id}
          position={[report.latitude, report.longitude]}
          icon={createMarkerIcon(report.category, report.status)}
          eventHandlers={{ click: () => onMarkerClick(report) }}
        >
          <Popup className="custom-popup">
            <div className="popup-cat" style={{ color: CAT_COLORS[report.category] }}>
              {CAT_ICONS[report.category]} {report.category === 'jalan' ? 'Jalan Rosak'
                : report.category === 'lampu_trafik' ? 'Lampu Trafik'
                : report.category === 'papan_tanda' ? 'Papan Tanda' : 'Lain-lain'}
            </div>
            <div className="popup-desc">
              {report.description || 'Tiada penerangan'}
            </div>
            <span className={`status-badge status-${report.status}`}>
              {STATUS_LABELS[report.status]}
            </span>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
