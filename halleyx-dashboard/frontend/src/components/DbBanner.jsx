import { useEffect, useState } from 'react';

export default function DbBanner() {
  const [info, setInfo] = useState(null); // null | { db: 'mongodb'|'nedb' } | 'error'

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setInfo(d))
      .catch(() => setInfo('error'));
  }, []);

  if (!info) return null;

  if (info === 'error') {
    return (
      <div className="db-banner db-banner--error">
        ⚠️ Cannot reach backend. Make sure the server is running on port 5000.
      </div>
    );
  }

  if (info.db === 'nedb') {
    return (
      <div className="db-banner db-banner--info">
        ℹ️ Running on local file storage (NeDB). Start MongoDB for full persistence.
      </div>
    );
  }

  // MongoDB connected — no banner, keep UI clean
  return null;
}
