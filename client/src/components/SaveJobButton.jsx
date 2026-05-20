import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SaveJobButton({ job }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!user || user.role !== 'jobSeeker') return null;
  if (job.status !== 'open') return null;

  const toggle = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/jobs/${job._id}/save`);
      setSaved(res.data.saved);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`text-xl ${saved ? 'text-yellow-500' : 'text-gray-300'} hover:text-yellow-500 transition`}
      title={saved ? 'Unsave' : 'Save'}
    >
      ★
    </button>
  );
}