import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJobs, applyForJob } from '../services/api';

export default function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    getJobs()
      .then((response) => {
        const selectedJob = response.data.find(
          (item) => String(item.id) === String(id)
        );

        setJob(selectedJob || null);
      })
      .catch((error) => {
        console.error('Job loading error:', error);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    setMessage('');

    try {
      const response = await applyForJob(id);

      setMessage(response.data.message);
      setAlreadyApplied(true);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Unable to submit application. Please login again.';

      setMessage(errorMessage);

      if (error.response?.status === 409) {
        setAlreadyApplied(true);
      }
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="container py-5">Loading job details...</div>;
  }

  if (!job) {
    return (
      <div className="container py-5">
        <h2>Job not found</h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    );
  }

  const skills = (job.required_skills || '')
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);

  return (
    <div className="dashboard-page">
      <nav className="navbar-custom">
        <Link to="/dashboard" className="brand">
          <span className="brand-icon">C</span>
          Career<span>Path</span>
        </Link>

        <Link to="/dashboard" className="secondary-button">
          ← Dashboard
        </Link>
      </nav>

      <main className="dashboard-content">
        <span className="hero-badge">JOB OPPORTUNITY</span>

        <h1>{job.title}</h1>
        <p>{job.description}</p>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>Company</h3>
            <p>{job.company}</p>
          </div>

          <div className="feature-card">
            <h3>Location</h3>
            <p>{job.location}</p>
          </div>

          <div className="feature-card">
            <h3>Job Type</h3>
            <p>{job.job_type}</p>
          </div>

          <div className="feature-card">
            <h3>Salary</h3>
            <p>{job.salary || 'Not specified'}</p>
          </div>
        </div>

        <section className="data-section">
          <h2>Required Skills</h2>

          <div className="feature-grid">
            {skills.length ? (
              skills.map((skill, index) => (
                <div className="feature-card" key={index}>
                  <h3>✦ {skill}</h3>
                </div>
              ))
            ) : (
              <p>Skills not specified.</p>
            )}
          </div>
        </section>

        <section className="data-section">
          <h2>Apply for this Job</h2>
          <p>
            Submit your application to {job.company}.
          </p>

          {message && (
            <div className="feature-card">
              <p>{message}</p>
            </div>
          )}

          <button
            type="button"
            className="primary-button"
            onClick={handleApply}
            disabled={applying || alreadyApplied}
          >
            {applying
              ? 'Submitting...'
              : alreadyApplied
                ? 'Already Applied ✓'
                : 'Apply for Job →'}
          </button>
        </section>

        <Link to="/dashboard" className="secondary-button">
          Explore More Jobs →
        </Link>
      </main>
    </div>
  );
}
