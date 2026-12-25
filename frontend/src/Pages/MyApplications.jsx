import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyApplications } from '../services/api';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyApplications()
      .then((response) => {
        setApplications(response.data);
      })
      .catch((err) => {
        console.error('Applications loading error:', err);
        setError('Unable to load your applications. Please login again.');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="dashboard-page">
        <main className="dashboard-content">
          <h2>Loading your applications...</h2>
        </main>
      </div>
    );
  }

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
        <span className="hero-badge">STUDENT WORKSPACE</span>

        <h1>My Applications</h1>
        <p>Track all the jobs you have applied for.</p>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>Total Applications</h3>
            <h2>{applications.length}</h2>
          </div>

          <div className="feature-card">
            <h3>Under Review</h3>
            <h2>
              {applications.filter(
                (item) => item.status === 'Under Review'
              ).length}
            </h2>
          </div>

          <div className="feature-card">
            <h3>Shortlisted</h3>
            <h2>
              {applications.filter(
                (item) => item.status === 'Shortlisted'
              ).length}
            </h2>
          </div>
        </div>

        {error && <div className="feature-card">{error}</div>}

        {applications.length === 0 && !error ? (
          <div className="feature-card">
            <h2>No applications yet</h2>
            <p>Explore available jobs and apply for your first job.</p>
            <Link to="/dashboard" className="primary-button">
              Explore Jobs →
            </Link>
          </div>
        ) : (
          <section className="data-section">
            <h2>Applied Jobs</h2>

            <div className="feature-grid">
              {applications.map((application) => (
                <div className="feature-card" key={application.id}>
                  <span className="hero-badge">
                    {application.status}
                  </span>

                  <h3>{application.job_title}</h3>
                  <p>{application.company}</p>

                  <p>📍 {application.location}</p>
                  <p>Salary: {application.salary || 'Not specified'}</p>

                  <p>
                    Applied on:{' '}
                    {new Date(application.applied_at).toLocaleDateString()}
                  </p>

                  <Link
                    to={`/job/${application.job_id}`}
                    className="primary-button"
                  >
                    View Job →
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
