import { createContext, useContext, useMemo, useState } from 'react';
import { mockReports } from './mockData';

const ReportsContext = createContext(null);

export function ReportsProvider({ children }) {
  const [reports, setReports] = useState(mockReports);
  const [filters, setFilters] = useState({ eventTypes: new Set(), verified: 'all', radiusKm: null, center: null });

  const addReport = (report) => {
    setReports((prev) => [{ ...report, id: String(prev.length + 1) }, ...prev]);
  };

  const addRandomNearby = (center, radiusKm, count = 5) => {
    if (!center || !radiusKm) return;
    const newOnes = Array.from({ length: count }).map((_, i) => {
      const angle = Math.random() * 2 * Math.PI;
      const rKm = Math.random() * radiusKm;
      const dLat = (rKm / 111) * Math.cos(angle);
      const dLon = (rKm / (111 * Math.cos((center.latitude * Math.PI) / 180))) * Math.sin(angle);
      return {
        userName: `nearby_${i + 1}`,
        timestamp: Date.now(),
        description: `Nearby incident within ${radiusKm}km`,
        eventType: 'Nearby',
        sentiment: (Math.random() * 2 - 1) * 0.5,
        verified: Math.random() > 0.3,
        location: { latitude: center.latitude + dLat, longitude: center.longitude + dLon },
        media: null,
      };
    });
    setReports((prev) => [
      ...newOnes.map((r, idx) => ({ ...r, id: String(prev.length + idx + 1) })),
      ...prev,
    ]);
  };

  const setTypeFilter = (types) => setFilters((f) => ({ ...f, eventTypes: new Set(types) }));
  const setVerifiedFilter = (v) => setFilters((f) => ({ ...f, verified: v }));
  const setRadiusFilter = (center, radiusKm) => setFilters((f) => ({ ...f, center, radiusKm }));

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filters.eventTypes.size && !filters.eventTypes.has(r.eventType)) return false;
      if (filters.verified !== 'all') {
        const want = filters.verified === 'verified';
        if (r.verified !== want) return false;
      }
      if (filters.radiusKm && filters.center) {
        const dx = (r.location.latitude - filters.center.latitude) * 111;
        const dy = (r.location.longitude - filters.center.longitude) * 111 * Math.cos((filters.center.latitude * Math.PI) / 180);
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > filters.radiusKm) return false;
      }
      return true;
    });
  }, [reports, filters]);

  const value = useMemo(() => ({ reports: filteredReports, addReport, addRandomNearby, setTypeFilter, setVerifiedFilter, setRadiusFilter, rawReports: reports, filters }), [filteredReports, reports]);
  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error('useReports must be used within ReportsProvider');
  return ctx;
}

