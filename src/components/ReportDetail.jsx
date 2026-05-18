import { X, MapPin, Clock, Tag } from 'lucide-react';

const CAT_LABELS = {
  jalan: { label: 'Jalan Rosak', icon: '🛣️', color: '#e63946' },
  lampu_trafik: { label: 'Lampu Trafik', icon: '🚦', color: '#f4a261' },
  papan_tanda: { label: 'Papan Tanda', icon: '🪧', color: '#2a9d8f' },
  lain: { label: 'Lain-lain', icon: '⚠️', color: '#457b9d' },
};

const STATUS_LABELS = {
  pending: { label: 'Menunggu', cls: 'status-pending' },
  dalam_proses: { label: 'Dalam Proses', cls: 'status-dalam_proses' },
  selesai: { label: 'Selesai', cls: 'status-selesai' },
};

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

export default function ReportDetail({ report, onClose }) {
  const cat = CAT_LABELS[report.category] || CAT_LABELS.lain;
  const status = STATUS_LABELS[report.status] || STATUS_LABELS.pending;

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
          {report.image_url && (
            <img src={report.image_url} className="detail-img" alt="Gambar laporan" />
          )}

          <div className="detail-row">
            <Tag size={16} color={cat.color} />
            <span className={`status-badge ${status.cls}`}>{status.label}</span>
          </div>

          {report.description && (
            <div className="detail-row">
              <span style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.5 }}>
                {report.description}
              </span>
            </div>
          )}

          <div className="detail-row">
            <MapPin />
            <span>
              {report.address || `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`}
            </span>
          </div>

          <div className="detail-row">
            <Clock />
            <span>{timeAgo(report.created_at)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
