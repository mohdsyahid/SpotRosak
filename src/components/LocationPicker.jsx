import { useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { X, MapPin, Check } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Pin marker untuk location picker
const pinIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      transform: translateY(-100%);
    ">
      <div style="
        width: 32px; height: 32px;
        background: #e63946;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      "></div>
    </div>
  `,
  iconSize: [32, 40],
  iconAnchor: [16, 40],
});

function ClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function LocationPicker({ initialLocation, onConfirm, onClose }) {
  // Default: Malaysia center
  const defaultCenter = initialLocation || { lat: 3.1390, lng: 101.6869 };
  const [selected, setSelected] = useState(initialLocation || null);

  const handleSelect = useCallback((loc) => {
    setSelected(loc);
  }, []);

  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxHeight: '95vh' }}>
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">📍 Pin Lokasi</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Instruction */}
        <div style={{
          padding: '10px 20px',
          background: '#fff3cd',
          fontSize: 13,
          color: '#856404',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <MapPin size={14} />
          Tap pada peta untuk pilih lokasi kerosakan
        </div>

        {/* Map */}
        <div style={{ height: '55vh', position: 'relative' }}>
          <MapContainer
            center={[defaultCenter.lat, defaultCenter.lng]}
            zoom={initialLocation ? 15 : 10}
            style={{ height: '100%', width: '100%' }}
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ClickHandler onLocationSelect={handleSelect} />
            {selected && (
              <Marker position={[selected.lat, selected.lng]} icon={pinIcon} />
            )}
          </MapContainer>

          {/* Crosshair hint kalau belum select */}
          {!selected && (
            <div style={{
              position: 'absolute',
              top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 1000,
              background: 'rgba(0,0,0,0.5)',
              color: 'white',
              padding: '6px 14px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}>
              Tap untuk pin lokasi
            </div>
          )}
        </div>

        {/* Selected coords */}
        {selected && (
          <div style={{
            padding: '12px 20px',
            background: 'var(--bg)',
            borderTop: '1px solid var(--border)',
            fontSize: 13,
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <MapPin size={14} color="var(--primary)" />
            <span>
              <strong style={{ color: 'var(--text)' }}>Lokasi dipilih: </strong>
              {selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}
            </span>
          </div>
        )}

        {/* Buttons */}
        <div style={{ padding: '12px 20px', display: 'flex', gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: '12px',
              borderRadius: 'var(--radius-sm)',
              border: '1.5px solid var(--border)',
              background: 'white',
              fontSize: 14, fontWeight: 600,
              cursor: 'pointer', color: 'var(--text-muted)',
            }}
          >
            Batal
          </button>
          <button
            onClick={() => selected && onConfirm(selected)}
            disabled={!selected}
            style={{
              flex: 2, padding: '12px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: selected ? 'var(--primary)' : 'var(--border)',
              color: 'white',
              fontSize: 14, fontWeight: 700,
              cursor: selected ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 6,
            }}
          >
            <Check size={16} />
            Sahkan Lokasi
          </button>
        </div>
      </div>
    </div>
  );
}
