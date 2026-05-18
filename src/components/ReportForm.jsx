import { useState, useRef } from 'react';
import { MapPin, X, Camera, Map } from 'lucide-react';
import { supabase } from '../supabaseClient';
import LocationPicker from './LocationPicker';

const CATEGORIES = [
  { id: 'jalan', label: 'Jalan Rosak', icon: '🛣️' },
  { id: 'lampu_trafik', label: 'Lampu Trafik', icon: '🚦' },
  { id: 'papan_tanda', label: 'Papan Tanda', icon: '🪧' },
  { id: 'lain', label: 'Lain-lain', icon: '⚠️' },
];

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

export default function ReportForm({ onClose, onSuccess, userLocation }) {
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [location, setLocation] = useState(userLocation || null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const fileRef = useRef();

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Resize/compress if too large (>5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Gambar terlalu besar. Sila pilih gambar kurang dari 5MB.');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const getLocation = () => {
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGettingLocation(false);
      },
      () => {
        setGettingLocation(false);
        alert('Gagal dapatkan lokasi. Pastikan GPS diaktifkan.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async () => {
    if (!category) return alert('Sila pilih kategori kerosakan.');
    if (!location) return alert('Sila aktifkan lokasi GPS atau pin lokasi anda.');

    setSubmitting(true);
    try {
      let image_url = null;

      // Upload image
      if (imageFile) {
        const ext = imageFile.name.split('.').pop().toLowerCase() || 'jpg';
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('report-images')
          .upload(fileName, imageFile, {
            contentType: imageFile.type || 'image/jpeg',
            upsert: true,
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw new Error('Gagal upload gambar: ' + uploadError.message);
        }

        // Build public URL manually — most reliable way
        image_url = `${SUPABASE_URL}/storage/v1/object/public/report-images/${fileName}`;
      }

      // Insert report
      const { error } = await supabase.from('reports').insert({
        category,
        description: description.trim() || null,
        latitude: location.lat,
        longitude: location.lng,
        image_url,
        status: 'pending',
      });

      if (error) throw error;

      onSuccess('Laporan berjaya dihantar! Terima kasih.');
      onClose();
    } catch (err) {
      console.error(err);
      alert('Ralat: ' + (err.message || 'Cuba lagi.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (showLocationPicker) {
    return (
      <LocationPicker
        initialLocation={location || userLocation}
        onConfirm={(loc) => {
          setLocation(loc);
          setShowLocationPicker(false);
        }}
        onClose={() => setShowLocationPicker(false)}
      />
    );
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Laporkan Kerosakan</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Category */}
          <div className="form-group">
            <label className="form-label">
              Jenis Kerosakan <span className="required">*</span>
            </label>
            <div className="cat-grid">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  className={`cat-btn ${category === cat.id ? 'selected' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  <span className="cat-icon">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Penerangan</label>
            <textarea
              className="form-textarea"
              placeholder="Huraikan kerosakan dengan lebih lanjut..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {/* Image */}
          <div className="form-group">
            <label className="form-label">Gambar</label>
            {imagePreview ? (
              <div style={{ position: 'relative' }}>
                <img src={imagePreview} className="img-preview" alt="Preview" />
                <button
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  style={{
                    position: 'absolute', top: 8, right: 8,
                    background: 'rgba(0,0,0,0.6)', border: 'none',
                    borderRadius: '50%', width: 28, height: 28,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'white'
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div className="img-upload" onClick={() => fileRef.current.click()}>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImage}
                  style={{ display: 'none' }}
                />
                <div className="img-upload-icon">
                  <Camera size={32} color="var(--text-muted)" />
                </div>
                <p className="img-upload-text">Ambil gambar atau pilih dari galeri</p>
              </div>
            )}
          </div>

          {/* Location */}
          <div className="form-group">
            <label className="form-label">
              Lokasi <span className="required">*</span>
            </label>
            <div className="location-box">
              <MapPin color={location ? 'var(--primary)' : 'var(--text-muted)'} />
              <div className="location-text">
                {location ? (
                  <>
                    <strong>Lokasi dikesan ✓</strong>
                    {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                  </>
                ) : (
                  <strong>Lokasi belum dikesan</strong>
                )}
              </div>
              <button className="location-btn" onClick={getLocation} disabled={gettingLocation}>
                {gettingLocation ? '...' : location ? 'GPS' : 'Kesan GPS'}
              </button>
            </div>

            {/* Manual pin button */}
            <button
              onClick={() => setShowLocationPicker(true)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: '1.5px dashed var(--border)',
                background: 'var(--bg)',
                color: 'var(--secondary)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Map size={16} />
              {location ? 'Tukar lokasi atas peta' : 'Pin lokasi atas peta'}
            </button>
          </div>

          {/* Submit */}
          <button
            className="btn-submit"
            onClick={handleSubmit}
            disabled={submitting || !category || !location}
          >
            {submitting ? (
              <>
                <div className="spinner" />
                Menghantar...
              </>
            ) : (
              <>
                <MapPin size={18} />
                Hantar Laporan
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
