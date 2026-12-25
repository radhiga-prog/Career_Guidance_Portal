import { useEffect, useState } from 'react';
import {
  getJobs,
  addJob,
  editJob,
  deleteJob
} from '../services/api';

const emptyForm = {
  title: '',
  company: '',
  location: '',
  description: '',
  required_skills: '',
  salary: '',
  job_type: 'Full Time'
};

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadJobs = async () => {
    try {
      const response = await getJobs();
      setJobs(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setMessage('Unable to load jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      if (editingId) {
        await editJob(editingId, form);
        setMessage('Job updated successfully!');
      } else {
        await addJob(form);
        setMessage('Job added successfully!');
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadJobs();
    } catch (error) {
      setMessage(
        error.response?.data
          ? JSON.stringify(error.response.data)
          : 'Something went wrong.'
      );
    }
  };

  const handleEdit = (job) => {
    setForm({
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      description: job.description || '',
      required_skills: job.required_skills || '',
      salary: job.salary || '',
      job_type: job.job_type || 'Full Time'
    });

    setEditingId(job.id);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      'Are you sure? Deleting this job will also delete its applications.'
    );

    if (!confirmed) return;

    try {
      await deleteJob(jobId);
      setMessage('Job deleted successfully!');
      await loadJobs();
    } catch (error) {
      setMessage('Unable to delete job.');
    }
  };

  const cancelEdit = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage('');
  };

  return (
    <div className="container py-5">
      <div className="mb-4">
        <h2 className="fw-bold">Job Management</h2>
        <p className="text-secondary">
          Add, edit and manage job opportunities.
        </p>
      </div>

      {message && (
        <div className="alert alert-info">
          {message}
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4 mb-5">
        <div className="card-body p-4">
          <h4 className="fw-bold mb-4">
            {editingId ? 'Edit Job' : 'Add New Job'}
          </h4>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              {[
                ['title', 'Job Title'],
                ['company', 'Company'],
                ['location', 'Location'],
                ['salary', 'Salary']
              ].map(([name, label]) => (
                <div className="col-md-6" key={name}>
                  <label className="form-label fw-semibold">
                    {label}
                  </label>
                  <input
                    className="form-control"
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    required
                  />
                </div>
              ))}

              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Job Type
                </label>
                <select
                  className="form-select"
                  name="job_type"
                  value={form.job_type}
                  onChange={handleChange}
                >
                  <option>Full Time</option>
                  <option>Part Time</option>
                  <option>Internship</option>
                  <option>Remote</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Required Skills
                </label>
                <input
                  className="form-control"
                  name="required_skills"
                  value={form.required_skills}
                  onChange={handleChange}
                  placeholder="Python, Django, React"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Job Description
                </label>
                <textarea
                  className="form-control"
                  rows="4"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-12 d-flex gap-2">
                <button className="btn btn-primary px-4" type="submit">
                  {editingId ? 'Update Job' : 'Add Job'}
                </button>

                {editingId && (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={cancelEdit}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      <h4 className="fw-bold mb-3">
        Available Jobs ({jobs.length})
      </h4>

      {loading ? (
        <p>Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <p className="text-secondary">No jobs available.</p>
      ) : (
        <div className="row g-3">
          {jobs.map((job) => (
            <div className="col-md-6" key={job.id}>
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  <h5 className="fw-bold">{job.title}</h5>
                  <p className="text-secondary mb-2">
                    {job.company} · {job.location}
                  </p>
                  <p className="mb-2">
                    <strong>Salary:</strong> {job.salary || 'Not specified'}
                  </p>
                  <p className="mb-2">
                    <strong>Skills:</strong> {job.required_skills}
                  </p>
                  <span className="badge bg-primary mb-3">
                    {job.job_type}
                  </span>

                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => handleEdit(job)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDelete(job.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
