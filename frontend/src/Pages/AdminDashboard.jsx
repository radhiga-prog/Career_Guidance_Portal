import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAdminApplications,
  updateApplicationStatus,
  getAdminDashboardStats,
  getAdminApplicationStatusChart
} from '../services/api';

export default function AdminDashboard() {
  const [applications, setApplications] = useState([]);

  const [stats, setStats] = useState({
    total_applications: 0,
    total_jobs: 0,
    total_students: 0
  });

  const [chartData, setChartData] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statsError, setStatsError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadApplications = async () => {
    try {
      setError('');
      const response = await getAdminApplications();
      setApplications(response.data);
    } catch (err) {
      setError(
        err.response?.status === 403
          ? 'Admin access only. Please login with a staff/admin account.'
          : 'Unable to load applications.'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      setStatsError('');
      const response = await getAdminDashboardStats();
      setStats(response.data);
    } catch {
      setStatsError('Unable to load dashboard statistics.');
    }
  };

  const loadChartData = async () => {
    try {
      const response = await getAdminApplicationStatusChart();
      setChartData(response.data);
    } catch {
      setStatsError('Unable to load dashboard statistics.');
    }
  };

  useEffect(() => {
    loadApplications();
    loadStats();
    loadChartData();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdatingId(id);

      await updateApplicationStatus(id, newStatus);

      setApplications((previous) =>
        previous.map((application) =>
          application.id === id
            ? { ...application, status: newStatus }
            : application
        )
      );

      await loadChartData();
    } catch {
      alert('Status update failed. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const statusOptions = [
    'Applied',
    'Under Review',
    'Shortlisted',
    'Rejected',
    'Selected'
  ];

  const statusColors = {
    Applied: '#6366f1',
    'Under Review': '#f59e0b',
    Shortlisted: '#0ea5e9',
    Rejected: '#ef4444',
    Selected: '#10b981'
  };

  const maxCount = Math.max(
    1,
    ...chartData.map((item) => item.count)
  );

  if (loading) {
    return <div className="container py-5">Loading dashboard...</div>;
  }

  return (
  <div className="container py-5 admin-dashboard-page">

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-2">Admin Dashboard</h2>
          <p className="text-muted mb-0">
            Monitor students, jobs and applications.
          </p>
        </div>

        <Link
          to="/admin/jobs"
          className="btn btn-primary px-4"
        >
          + Manage Jobs
        </Link>

        <Link
        to="/admin/students"
        className="btn btn-outline-primary px-4">
            Manage Students
        </Link>

        <Link to="/admin/courses" className="btn btn-outline-primary ms-2">
            Manage Courses
        </Link>

        <Link to="/admin/careers" className="btn btn-outline-primary ms-2">
            Manage Careers
        </Link>

      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!error && (
        <>
          {statsError && (
            <div className="alert alert-warning">
              {statsError}
            </div>
          )}

          {/* STATISTICS CARDS */}
          <div className="row g-4 mb-5">

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <p className="text-muted mb-2">Total Applications</p>
                <h2 className="fw-bold text-primary">
                  {stats.total_applications}
                </h2>
                <small className="text-muted">
                  Student job applications
                </small>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <p className="text-muted mb-2">Total Jobs</p>
                <h2 className="fw-bold text-success">
                  {stats.total_jobs}
                </h2>
                <small className="text-muted">
                  Available job opportunities
                </small>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <p className="text-muted mb-2">Total Students</p>
                <h2 className="fw-bold text-info">
                  {stats.total_students}
                </h2>
                <small className="text-muted">
                  Registered student accounts
                </small>
              </div>
            </div>

          </div>

          {/* APPLICATION STATUS CHART */}
          <div className="card admin-status-chart shadow-sm rounded-4 p-4 mb-5">

            <div className="mb-4">
              <h5 className="fw-bold mb-1">
                Application Status Overview
              </h5>
              <p className="text-muted small mb-0">
                Live breakdown of student job applications.
              </p>
            </div>

            {chartData.length === 0 ? (
              <p className="text-muted">
                No application status data available.
              </p>
            ) : (
              <div className="d-flex flex-column gap-4">

                {chartData.map((item) => (
                  <div key={item.status}>

                    <div className="d-flex justify-content-between mb-2">
                      <span className="fw-semibold">
                        {item.status}
                      </span>

                      <span className="fw-bold">
                        {item.count}
                      </span>
                    </div>

                    <div
                      className="progress"
                      style={{
                        height: '12px',
                        backgroundColor: '#eef0f5',
                        borderRadius: '20px'
                      }}
                    >
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{
                          width: `${(item.count / maxCount) * 100}%`,
                          backgroundColor:
                            statusColors[item.status] || '#6366f1',
                          borderRadius: '20px',
                          transition: 'width 0.5s ease'
                        }}
                        aria-valuenow={item.count}
                        aria-valuemin="0"
                        aria-valuemax={maxCount}
                      />
                    </div>

                  </div>
                ))}

              </div>
            )}

          </div>

          {/* ALL APPLICATIONS */}
          <div className="card shadow-sm border-0 rounded-4 p-3">

            <h5 className="fw-bold mb-3">
              All Applications
            </h5>

            {applications.length === 0 ? (
              <p className="text-muted">
                No applications found.
              </p>
            ) : (
              <div className="table-responsive">

                <table className="table align-middle">

                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Job</th>
                      <th>Company</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {applications.map((application) => (
                      <tr key={application.id}>

                        <td>
                          <strong>
                            {application.student_name}
                          </strong>
                          <br />
                          <small className="text-muted">
                            {application.student_email}
                          </small>
                        </td>

                        <td>{application.job_title}</td>

                        <td>{application.company}</td>

                        <td>
                          {new Date(
                            application.applied_at
                          ).toLocaleDateString()}
                        </td>

                        <td>
                          <select
                            className="form-select"
                            value={application.status}
                            disabled={updatingId === application.id}
                            onChange={(event) =>
                              handleStatusChange(
                                application.id,
                                event.target.value
                              )
                            }
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            )}

          </div>
        </>
      )}

    </div>
  );
}
