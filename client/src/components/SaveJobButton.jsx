import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SaveJobButton({ job }) {
  const { isAuthenticated } = useAuth();
  const [saved, setSaved] = useState(job.isSaved || false);
  const [loading, setLoading] = useState(false);

  if (!isAuthenticated) return null;

  const handleToggle = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/jobs/${job._id}/save`);
      setSaved(res.data.saved);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading || job.status !== 'open'}
      title={saved ? 'Unsave' : 'Save'}
      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
    >
      <span style={{ fontSize: '18px', color: saved ? '#D0BBA0' : '#ccc' }}>
        {saved ? '★' : '☆'}
      </span>
    </button>
  );
}