import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const JOB_TYPES = ['full-time', 'part-time', 'internship'];

export default function CreateJobPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    company: '',
    description: '',
    requirements: '',
    location: '',
    type: 'full-time',
    salary: '',
    totalSlots: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [createdJob, setCreatedJob] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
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
      const res = await api.post('/jobs', payload);
      setCreatedJob(res.data.job || res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create job.');
    } finally {
      setLoading(false);
    }
  };

  if (createdJob) {
    return (
      <div>
        <h2>Job Posted Successfully!</h2>
        <p><strong>Title:</strong> {createdJob.title}</p>
        <p><strong>Company:</strong> {createdJob.company}</p>
        <p><strong>Location:</strong> {createdJob.location}</p>
        <p><strong>Type:</strong> {createdJob.type}</p>
        <p>
          <strong>AI-Assigned Category:</strong>{' '}
          <span>{createdJob.category}</span>
        </p>
        <button onClick={() => navigate('/recruiter/dashboard')}>
          Back to Dashboard
        </button>
        <button
          onClick={() => {
            setCreatedJob(null);
            setForm({
              title: '',
              company: '',
              description: '',
              requirements: '',
              location: '',
              type: 'full-time',
              salary: '',
              totalSlots: '',
            });
          }}
        >
          Post Another Job
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1>Post a New Job</h1>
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
            placeholder="React.js&#10;Node.js&#10;MongoDB"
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
        <p>
          The job category will be automatically assigned by AI based on your description.
        </p>
        <button type="submit" disabled={loading}>
          {loading ? 'Posting...' : 'Post Job'}
        </button>
        <button type="button" onClick={() => navigate('/recruiter/dashboard')}>
          Cancel
        </button>
      </form>
    </div>
  );
}