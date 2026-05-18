import { useState, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { supabase } from '../supabaseClient';

const CAT_LABELS = {
  jalan: { label: 'Jalan Rosak', icon: '🛣️' },
  lampu_trafik: { label: 'Lampu Trafik', icon: '🚦' },
  papan_tanda: { label: 'Papan Tanda', icon: '🪧' },
  lain: { label: 'Lain-lain', icon: '⚠️' },
};

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Menunggu', cls: 'status-pending' },
  { value: 'dalam_proses', label: 'Dalam Proses', cls: 'status-dalam_proses' },
  { value: 'selesai', label: 'Selesai', cls: 'status-selesai' },
];

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Baru sahaja';
  if (mins < 60) return `${mins} min lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  return `${Math.floor(hrs / 24)} hari lalu`;
}

export default function AdminPanel({ onClose }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchReports = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });
    setReports(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const updateStatus = async (id, newStatus) => {
    setUpdating(id);
    const { error } = await supabase
      .from('reports')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
    }
    setUpdating(null);
  };

  const deleteReport = async (id) => {
    if (!confirm('Padam laporan ini?')) return;
    await supabase.from('reports').delete().eq('id', id);
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  const filtered = filterStatus === 'all'
    ? reports
    : reports.filter((r) => r.status === filterStatus);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxHeight: '95vh' }}>
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">⚙️ Admin Panel</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Stats */}
        <div style={{
          display: 'flex', gap: 8, padding: '12px 20px',
          borderBottom: '1px solid var(--border)', overflowX: 'auto'
        }}>
          {[
            { label: 'Semua', value: 'all', count: reports.length },
            { label: 'Menunggu', value: 'pending', count: reports.filter(r => r.status === 'pending').length },
            { label: 'Dalam Proses', value: 'dalam_proses', count: reports.filter(r => r.status === 'dalam_proses').length },
            { label: 'Selesai', value: 'selesai', count: reports.filter(r => r.status === 'selesai').length },
          ].map((s) => (
            <button
              key={s.value}
              onClick={() => setFilterStatus(s.value)}
              style={{
                flexShrink: 0,
                padding: '6px 12px',
                borderRadius: 20,
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                background: filterStatus === s.value ? 'var(--primary)' : 'var(--bg)',
                color: filterStatus === s.value ? 'white' : 'var(--text-muted)',
                display: 'flex', alignItems: 'center', gap: 5,
              }}
            >
              {s.label}
              <span style={{
                background: filterStatus === s.value ? 'rgba(255,255,255,0.3)' : 'var(--border)',
                borderRadius: 10, padding: '1px 6px', fontSize: 11,
              }}>
                {s.count}
              </span>
            </button>
          ))}
        </div>

        {/* List */}
        <div className="modal-body" style={{ padding: '12px 16px', gap: 10 }}>
          {loading ? (
            <div className="empty-state"><div className="empty-icon">⏳</div><p>Memuatkan...</p></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📭</div><p>Tiada laporan</p></div>
          ) : (
            filtered.map((report) => {
              const cat = CAT_LABELS[report.category] || CAT_LABELS.lain;
              return (
                <div key={report.id} style={{
                  background: 'var(--bg)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 12,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                }}>
                  {/* Thumb */}
                  {report.image_url ? (
                    <img
                      src={report.image_url}
                      style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                      alt=""
                    />
                  ) : (
                    <div style={{
                      width: 56, height: 56, borderRadius: 8, background: 'var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 24, flexShrink: 0,
                    }}>
                      {cat.icon}
                    </div>
                  )}

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 2 }}>
                      {cat.icon} {cat.label} · {timeAgo(report.created_at)}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 8, 
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {report.description || 'Tiada penerangan'}
                    </div>

                    {/* Status selector */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ position: 'relative', flex: 1 }}>
                        <select
                          value={report.status}
                          onChange={(e) => updateStatus(report.id, e.target.value)}
                          disabled={updating === report.id}
                          style={{
                            width: '100%',
                            padding: '6px 28px 6px 10px',
                            borderRadius: 8,
                            border: '1.5px solid var(--border)',
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            appearance: 'none',
                            background: 'white',
                            color: 'var(--text)',
                          }}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        <ChevronDown size={14} style={{
                          position: 'absolute', right: 8, top: '50%',
                          transform: 'translateY(-50%)', pointerEvents: 'none',
                          color: 'var(--text-muted)'
                        }} />
                      </div>

                      {updating === report.id && (
                        <div className="spinner" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--primary)' }} />
                      )}

                      <button
                        onClick={() => deleteReport(report.id)}
                        style={{
                          padding: '6px 10px', borderRadius: 8,
                          border: '1.5px solid #ffcdd2',
                          background: '#fff5f5', color: '#c1121f',
                          fontSize: 12, fontWeight: 600, cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        Padam
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
