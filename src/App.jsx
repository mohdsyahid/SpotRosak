import { useState, useEffect, useCallback } from 'react';
import { Plus, Navigation, Settings } from 'lucide-react';
import { supabase } from './supabaseClient';
import MapView from './components/MapView';
import BottomSheet from './components/BottomSheet';
import ReportForm from './components/ReportForm';
import ReportDetail from './components/ReportDetail';
import AdminPanel from './components/AdminPanel';
import './App.css';

const FILTERS = [
  { id: 'all', label: 'Semua', icon: '🗺️' },
  { id: 'jalan', label: 'Jalan', icon: '🛣️' },
  { id: 'lampu_trafik', label: 'Trafik', icon: '🚦' },
  { id: 'papan_tanda', label: 'Papan', icon: '🪧' },
  { id: 'lain', label: 'Lain', icon: '⚠️' },
];

export default function App() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [flyTo, setFlyTo] = useState(null);
  const [toast, setToast] = useState(null);

  // Fetch reports
  const fetchReports = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) setReports(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchReports();

    // Realtime subscription
    const channel = supabase
      .channel('reports-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => {
        fetchReports();
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [fetchReports]);

  // Get user location on mount — auto fly to user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLocation(loc);
          // Auto fly ke lokasi user bila app mula
          setFlyTo(loc);
          setTimeout(() => setFlyTo(null), 3000);
        },
        () => {} // silent fail — kekal Malaysia view
      );
    }
  }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleMarkerClick = (report) => {
    setSelectedReport(report);
  };

  const handleReportClick = (report) => {
    setSelectedReport(report);
    setFlyTo({ lat: report.latitude, lng: report.longitude });
    setTimeout(() => setFlyTo(null), 2000);
  };

  const handleLocateMe = () => {
    if (userLocation) {
      setFlyTo({ ...userLocation });
      setTimeout(() => setFlyTo(null), 2000);
    } else {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLocation(loc);
          setFlyTo(loc);
          setTimeout(() => setFlyTo(null), 2000);
        },
        () => showToast('Gagal kesan lokasi', 'error')
      );
    }
  };

  const filteredReports = filter === 'all'
    ? reports
    : reports.filter((r) => r.category === filter);

  return (
    <div className="app">
      {/* Map */}
      <div className="map-wrapper">
        <MapView
          reports={filteredReports}
          onMarkerClick={handleMarkerClick}
          userLocation={userLocation}
          flyTo={flyTo}
        />
      </div>

      {/* Top bar */}
      <div className="topbar">
        <div className="topbar-logo">
          <div className="dot">
            <Navigation size={16} />
          </div>
          <span className="topbar-title">Spot<span>Rosak</span></span>
        </div>
        <div className="topbar-stats">
          <span className="count">{reports.length}</span>
          <span>laporan</span>
        </div>
      </div>

      {/* Filter chips */}
      <div className="filter-bar">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={`chip ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.icon} {f.label}
          </button>
        ))}
      </div>

      {/* Locate me button */}
      <button
        onClick={handleLocateMe}
        style={{
          position: 'absolute',
          bottom: 210,
          left: 16,
          zIndex: 20,
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
          color: 'var(--secondary)',
        }}
        title="Lokasi saya"
      >
        <Navigation size={20} />
      </button>

      {/* FAB - Report button */}
      <button className="fab" onClick={() => setShowForm(true)} title="Laporkan kerosakan">
        <Plus size={26} />
      </button>

      {/* Bottom sheet */}
      <BottomSheet
        reports={filteredReports}
        onReportClick={handleReportClick}
        loading={loading}
      />

      {/* Report form modal */}
      {showForm && (
        <ReportForm
          onClose={() => setShowForm(false)}
          onSuccess={(msg) => {
            showToast(msg);
            fetchReports();
          }}
          userLocation={userLocation}
        />
      )}

      {/* Report detail modal */}
      {selectedReport && (
        <ReportDetail
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onStatusUpdate={(id, newStatus) => {
            setReports((prev) =>
              prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
            );
            setSelectedReport((prev) => ({ ...prev, status: newStatus }));
          }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.type}`}>{toast.msg}</div>
      )}
    </div>
  );
}
