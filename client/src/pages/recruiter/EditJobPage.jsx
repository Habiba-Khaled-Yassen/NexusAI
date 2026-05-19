import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

const JOB_TYPES = ['full-time', 'part-time', 'internship'];

export default function EditJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [updatedCategory, setUpdatedCategory] = useState(null);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/jobs/${id}`);
      const job = res.data.job || res.data;
      setForm({
        title: job.title || '',
        company: job.company || '',
        description: job.description || '',
        requirements: Array.isArray(job.requirements)
          ? job.requirements.join('\n')
          : job.requirements || '',
        location: job.location || '',
        type: job.type || 'full-time',
        salary: job.salary || '',
        totalSlots: job.totalSlots || '',
      });
    } catch {
      setError('Failed to load job details.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        ...form,
        requirements: form.requirements
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean),
        salary: form.salary ? Number(form.salary) : undefined,
        totalSlots: form.totalSlots ? Number(form.totalSlots) : undefined,
      };
      const res = await api.patch(`/jobs/${id}`, payload);
      const updated = res.data.job || res.data;
      setUpdatedCategory(updated.category);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update job.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading job details...</div>;
  if (error && !form) return <div>{error}</div>;

  if (success) {
    return (
      <div>
        <h2>Job Updated Successfully!</h2>
        {updatedCategory && (
          <p>
            <strong>AI Re-assigned Category:</strong>{' '}
            <span>{updatedCategory}</span>
          </p>
        )}
        <button onClick={() => navigate('/recruiter/dashboard')}>
          Back to Dashboard
        </button>
        <button onClick={() => setSuccess(false)}>Keep Editing</button>
      </div>
    );
  }

  return (
    <div>
      <h1>Edit Job</h1>
      <p>Note: editing the description will re-trigger AI category classification.</p>
      {error && <div>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Job Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Company *</label>
          <input
            name="company"
            value={form.company}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Location *</label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Job Type *</label>
          <select name="type" value={form.type} onChange={handleChange}>
            {JOB_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Description *</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            required
          />
        </div>
        <div>
          <label>Requirements * (one per line)</label>
          <textarea
            name="requirements"
            value={form.requirements}
            onChange={handleChange}
            rows={4}
            required
          />
        </div>
        <div>
          <label>Salary (optional)</label>
          <input
            name="salary"
            type="number"
            min="0"
            value={form.salary}
            onChange={handleChange}
            placeholder="e.g. 3000"
          />
        </div>
        <div>
          <label>Total Slots (optional)</label>
          <input
            name="totalSlots"
            type="number"
            min="1"
            value={form.totalSlots}
            onChange={handleChange}
          />
        </div>
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        <button type="button" onClick={() => navigate('/recruiter/dashboard')}>
          Cancel
        </button>
      </form>
    </div>
  );
}