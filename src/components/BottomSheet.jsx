import { useState } from 'react';
import { MapPin, Clock } from 'lucide-react';

const CAT_LABELS = {
  jalan: { label: 'Jalan Rosak', icon: '🛣️', cls: 'cat-jalan' },
  lampu_trafik: { label: 'Lampu Trafik', icon: '🚦', cls: 'cat-lampu_trafik' },
  papan_tanda: { label: 'Papan Tanda', icon: '🪧', cls: 'cat-papan_tanda' },
  lain: { label: 'Lain-lain', icon: '⚠️', cls: 'cat-lain' },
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
  if (mins < 60) return `${mins} min lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  return `${days} hari lalu`;
}

export default function BottomSheet({ reports, onReportClick, loading }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`bottom-sheet ${expanded ? '' : 'collapsed'}`}>
      {/* Handle */}
      <div className="sheet-handle-area" onClick={() => setExpanded(!expanded)}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <span className="sheet-title">
            {expanded ? 'Laporan Terkini' : '📋 Laporan Terkini'}
          </span>
          <span className="sheet-badge">{reports.length}</span>
        </div>
      </div>

      {/* Content */}
      <div className="sheet-content">
        {loading ? (
          <div className="empty-state">
            <div className="empty-icon">⏳</div>
            <p>Memuatkan laporan...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🗺️</div>
            <p>Tiada laporan lagi.<br />Jadilah yang pertama melaporkan!</p>
          </div>
        ) : (
          reports.map((report) => {
            const cat = CAT_LABELS[report.category] || CAT_LABELS.lain;
            const status = STATUS_LABELS[report.status] || STATUS_LABELS.pending;
            return (
              <div
                key={report.id}
                className="report-card"
                onClick={() => onReportClick(report)}
              >
                {report.image_url ? (
                  <img
                    src={report.image_url}
                    className="report-thumb"
                    alt="Gambar laporan"
                    loading="lazy"
                  />
                ) : (
                  <div className="report-thumb-placeholder">
                    {cat.icon}
                  </div>
                )}
                <div className="report-info">
                  <div className={`report-category ${cat.cls}`}>
                    {cat.icon} {cat.label}
                  </div>
                  <div className="report-desc">
                    {report.description || 'Tiada penerangan'}
                  </div>
                  <div className="report-meta">
                    <span className={`status-badge ${status.cls}`}>{status.label}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Clock size={10} />
                      {timeAgo(report.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
