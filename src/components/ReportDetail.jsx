import { useState } from 'react';
import { X, MapPin, Clock, Tag, ChevronDown } from 'lucide-react';
import { supabase } from '../supabaseClient';

const CAT_LABELS = {
  jalan: { label: 'Jalan Rosak', icon: '🛣️', color: '#e63946' },
  lampu_trafik: { label: 'Lampu Trafik', icon: '🚦', color: '#f4a261' },
  papan_tanda: { label: 'Papan Tanda', icon: '🪧', color: '#2a9d8f' },
  lain: { label: 'Lain-lain', icon: '⚠️', color: '#457b9d' },
};

const STATUS_OPTIONS = [
  { value: 'pending', label: '🟡 Menunggu', cls: 'status-pending' },
  { value: 'dalam_proses', label: '🔵 Dalam Proses', cls: 'status-dalam_proses' },
  { value: 'selesai', label: '🟢 Selesai', cls: 'status-selesai' },
];

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Baru sahaja';
  if (mins < 60) return `${mins} minit lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  return `${days} hari lalu`;
}

export default function ReportDetail({ report, onClose, onStatusUpdate }) {
  const [status, setStatus] = useState(report.status);
  const [updating, setUpdating] = useState(false);
  const [imgError, setImgError] = useState(false);

  const cat = CAT_LABELS[report.category] || CAT_LABELS.lain;
  const currentStatus = STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0];

  const handleStatusChange = async (newStatus) => {
    if (newStatus === status) return;
    setUpdating(true);
    const { error } = await supabase
      .from('reports')
      .update({ status: newStatus })
      .eq('id', report.id);

    if (!error) {
      setStatus(newStatus);
      if (onStatusUpdate) onStatusUpdate(report.id, newStatus);
    }
    setUpdating(false);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">
            {cat.icon} {cat.label}
          </h2>
          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Gambar */}
          {report.image_url && !imgError ? (
            <img
              src={report.image_url}
              className="detail-img"
              alt="Gambar laporan"
              onError={() => setImgError(true)}
            />
          ) : report.image_url && imgError ? (
            <div style={{
              background: 'var(--bg)', borderRadius: 'var(--radius-sm)',
              padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13,
            }}>
              📷 Gambar tidak dapat dipaparkan
            </div>
          ) : null}

          {/* Kemaskini Status */}
          <div style={{ background: 'var(--bg)', borderRadius: 'var(--radius-sm)', padding: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
              KEMASKINI STATUS
            </div>
            <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => handleStatusChange(s.value)}
                  disabled={updating}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: `2px solid ${status === s.value ? 'var(--primary)' : 'var(--border)'}`,
                    background: status === s.value ? '#fff5f5' : 'white',
                    color: status === s.value ? 'var(--primary)' : 'var(--text)',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: updating ? 'not-allowed' : 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: updating ? 0.6 : 1,
                    transition: 'all 0.15s',
                  }}
                >
                  {s.label}
                  {status === s.value && (
                    <span style={{ fontSize: 11, background: 'var(--primary)', color: 'white', padding: '2px 8px', borderRadius: 10 }}>
                      Semasa
                    </span>
                  )}
                </button>
              ))}
            </div>
            {updating && (
              <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                Mengemaskini...
              </div>
            )}
          </div>

          {/* Penerangan */}
          {report.description && (
            <div style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.6 }}>
              {report.description}
            </div>
          )}

          {/* Lokasi */}
          <div className="detail-row">
            <MapPin size={16} color="var(--primary)" />
            <span>
              {report.address || `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`}
            </span>
          </div>

          {/* Masa */}
          <div className="detail-row">
            <Clock size={16} />
            <span>{timeAgo(report.created_at)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
