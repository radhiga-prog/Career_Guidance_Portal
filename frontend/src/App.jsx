import { useEffect, useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate
} from 'react-router-dom';

import {
  registerUser,
  loginUser,
  getCareers,
  getCourses,
  getJobs,
  getRecommendations,
  getRecommendedCourses
} from './services/api';

import Profile from './Pages/Profile';
import CareerDetails from './Pages/CareerDetails';
import './App.css';
import CourseDetails from './Pages/CourseDetails';
import JobDetails from './Pages/JobDetails';
import MyApplications from './Pages/MyApplications';
import AdminDashboard from './Pages/AdminDashboard';
import AdminJobs from './Pages/AdminJobs';
import AdminStudents from './Pages/AdminStudents';
import AdminCourses from './Pages/AdminCourses';
import AdminCareers from './Pages/AdminCareers';

function Home() {
  return (
    <div className="app-shell">
      <nav className="navbar-custom">
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          Career<span>Path</span>
        </Link>

        <div className="nav-links">
          <Link to="/login">Login</Link>
          <Link to="/register" className="nav-button">
            Get Started →
          </Link>
        </div>
      </nav>

      <main className="hero">
        <div className="hero-content">
          <div className="hero-badge">✦ Your Future Starts Here</div>

          <h1>
            Discover Your
            <span> Perfect Career.</span>
          </h1>

          <p>
            Explore career opportunities, discover your strengths
            and build a future that matches your ambitions.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-button">
              Start Your Journey →
            </Link>
            <Link to="/login" className="secondary-button">
              Student Login
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-top">
              <span>CAREER DISCOVERY</span>
              <span>✦</span>
            </div>
            <div className="visual-symbol">✧</div>
            <h2>Your potential is limitless.</h2>
            <p>Find the path that turns your passion into progress.</p>
            <div className="visual-bottom">
              <span>Explore your future</span>
              <span>↗</span>
            </div>
          </div>
        </div>
      </main>

      <section className="features-section">
        <div className="section-heading">
          <span>EXPLORE YOUR POSSIBILITIES</span>
          <h2>Everything you need to move forward.</h2>
        </div>

        <div className="feature-grid">
          <Feature
            icon="✧"
            title="Career Discovery"
            description="Explore careers matching your skills and interests."
          />
          <Feature
            icon="◇"
            title="Skill Development"
            description="Discover learning opportunities and develop skills."
          />
          <Feature
            icon="↗"
            title="Job Opportunities"
            description="Explore job opportunities and plan your next step."
          />
        </div>
      </section>

      <footer className="footer">
        © 2026 CareerPath. Build your future with confidence.
      </footer>
    </div>
  );
}


function Feature({ icon, title, description }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}


function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <Link to="/" className="brand auth-brand">
        <span className="brand-icon">C</span>
        Career<span>Path</span>
      </Link>

      <div className="auth-card">
        <div className="auth-symbol">✦</div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {children}
      </div>

      <Link to="/" className="back-home">
        ← Back to Home
      </Link>
    </div>
  );
}


function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await registerUser(form);
      setError(false);
      setMessage('Account created successfully!');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(true);
      const data = err.response?.data;

      setMessage(
        data
          ? Object.values(data).flat().join(' ')
          : 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start building your career journey today."
    >
      {message && (
        <div className={`notice ${error ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label>Username</label>
        <input
          className="auth-input"
          placeholder="Enter your username"
          value={form.username}
          onChange={(e) =>
            setForm({ ...form, username: e.target.value })
          }
          required
        />

        <label>Email address</label>
        <input
          className="auth-input"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
          required
        />

        <label>Password</label>
        <input
          className="auth-input"
          type="password"
          minLength="6"
          placeholder="Create a password"
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
          required
        />

        <button className="auth-button" disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account →'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}


function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    password: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await loginUser(form);

      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      localStorage.setItem('username', response.data.username);

      navigate('/dashboard');
    } catch (err) {
      setMessage(
        err.response?.data?.error ||
        'Login failed. Please check your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in and continue your career journey."
    >
      {message && <div className="notice error">{message}</div>}

      <form onSubmit={handleSubmit}>
        <label>Username</label>
        <input
          className="auth-input"
          placeholder="Enter your username"
          value={form.username}
          onChange={(e) =>
            setForm({ ...form, username: e.target.value })
          }
          required
        />

        <label>Password</label>
        <input
          className="auth-input"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
          required
        />

        <button className="auth-button" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In →'}
        </button>
      </form>

      <p className="auth-switch">
        New to CareerPath? <Link to="/register">Create account</Link>
      </p>
    </AuthLayout>
  );
}


// JOB SEARCH COMPONENT
function JobSearch({ jobs }) {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('All');

  const jobTypes = [
    'All',
    ...new Set(jobs.map((job) => job.job_type).filter(Boolean))
  ];

  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase();
    const locationText = location.toLowerCase();

    const matchesSearch =
      job.title?.toLowerCase().includes(searchText) ||
      job.company?.toLowerCase().includes(searchText) ||
      job.description?.toLowerCase().includes(searchText) ||
      job.required_skills?.toLowerCase().includes(searchText);

    const matchesLocation =
      job.location?.toLowerCase().includes(locationText);

    const matchesType =
      jobType === 'All' || job.job_type === jobType;

    return matchesSearch && matchesLocation && matchesType;
  });

  return (
    <section className="data-section">
      <div className="job-heading">
        <span className="hero-badge">CAREER OPPORTUNITIES</span>
        <h2>Find Your Dream Job</h2>
        <p>Search opportunities that match your skills and interests.</p>
      </div>

      <div className="job-search-panel">
        <input
          className="job-search-input"
          type="text"
          placeholder="Search job title, company or skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <input
          className="job-search-input"
          type="text"
          placeholder="Search location..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <select
          className="job-search-input"
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
        >
          {jobTypes.map((type) => (
            <option key={type} value={type}>
              {type === 'All' ? 'All Job Types' : type}
            </option>
          ))}
        </select>
      </div>

      <div className="job-results-heading">
        <h3>Available Jobs</h3>
        <span>{filteredJobs.length} jobs found</span>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="feature-card">
          <h3>No matching jobs found</h3>
          <p>Try changing your search or filter options.</p>
        </div>
      ) : (
        <div className="feature-grid">
          {filteredJobs.map((job) => (
            <div className="feature-card job-card" key={job.id}>
              <div className="job-card-top">
                <span className="feature-icon">↗</span>
                <span className="job-type-label">
                  {job.job_type}
                </span>
              </div>

              <h3>{job.title}</h3>
              <p className="job-company">{job.company}</p>

              <p>{job.description}</p>

              <div className="job-meta">
                <span>📍 {job.location}</span>
                <span>💼 {job.job_type}</span>
              </div>

              {job.salary && (
                <p className="job-salary">
                  Salary: {job.salary}
                </p>
              )}

              {job.required_skills && (
                <p className="job-skills">
                  <strong>Skills:</strong> {job.required_skills}
                </p>
              )}

              <Link
                to={`/job/${job.id}`}
                className="primary-button"
              >
                View Job Details →
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Dashboard() {
  const navigate = useNavigate();

  const [careers, setCareers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const username = localStorage.getItem('username');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const results = await Promise.all([
          getCareers(),
          getCourses(),
          getJobs(),
          getRecommendations(),
          getRecommendedCourses()
        ]);

        setCareers(results[0].data);
        setCourses(results[1].data);
        setJobs(results[2].data);
        setRecommendations(
          results[3].data.recommendations || []
        );
        setRecommendedCourses(
          results[4].data.recommended_courses || []
        );
      } catch {
        setError(
          'Unable to load dashboard data. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (!localStorage.getItem('access_token')) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="dashboard-page">
      
<nav className="navbar-custom">
  <Link to="/" className="brand">
    <span className="brand-icon">C</span>
    Career<span>Path</span>
  </Link>

  <div className="nav-links">
    <Link to="/dashboard">Dashboard</Link>

    <Link to="/my-applications">
      My Applications
    </Link>

    <Link to="/admin">Admin Dashboard</Link>

    <Link to="/admin/jobs">Manage Jobs</Link>

    <Link to="/profile">My Profile</Link>

    <button className="logout-button" onClick={logout}>
      Logout
    </button>
  </div>
</nav>

      <div className="dashboard-content">
        <span className="hero-badge">STUDENT WORKSPACE</span>

        <h1>Welcome back, {username}!</h1>
        <p>Your career journey continues here.</p>

        <div className="hero-actions">
          <Link to="/profile" className="primary-button">
            Update My Profile →
          </Link>
        </div>

        {loading ? (
          <p>Loading your career information...</p>
        ) : (
          <>
            {error && <div className="notice error">{error}</div>}

            <div className="feature-grid dashboard-grid">
              <Feature
                icon="✧"
                title="Careers"
                description={`${careers.length} career paths available`}
              />

              <Feature
                icon="◇"
                title="Courses"
                description={`${courses.length} courses available`}
              />

              <Feature
                icon="↗"
                title="Jobs"
                description={`${jobs.length} job opportunities available`}
              />
            </div>

            <section className="data-section">
              <h2>Career Recommendations</h2>

              {recommendations.length === 0 ? (
                <p>
                  No recommendations yet. Add your skills to your
                  profile to discover matching careers.
                </p>
              ) : (
                <div className="feature-grid">
                 {recommendations.map((item, index) => {
  const requiredSkills = (item.career.required_skills || '')
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);

  const matchedSkills = item.matched_skills || [];

  const missingSkills = requiredSkills.filter(
    (skill) =>
      !matchedSkills.some(
        (matched) => matched.toLowerCase() === skill.toLowerCase()
      )
  );

  return (
    <div className="feature-card recommendation-card" key={index}>
      <h3>{item.career.title}</h3>

      <p>{item.career.description}</p>

      <div className="career-extra-info">
  <p>
    <strong>Average Salary:</strong>{' '}
    {item.career.average_salary}
  </p>

  <p>
    <strong>Career Growth:</strong>{' '}
    {item.career.growth}
  </p>

  <Link
    to={`/career/${item.career.id}`}
    className="career-details-btn"
  >
    View Career Details
  </Link>
</div>

      <div className="recommendation-match">
        <strong>Skill Match</strong>
        <span>{item.match_percentage}%</span>
      </div>

      <div className="recommendation-progress">
        <div
          className="recommendation-progress-fill"
          style={{ width: `${item.match_percentage}%` }}
        />
      </div>

      <div className="recommendation-skills">
        <strong>Matched Skills</strong>

        <div className="skill-tags">
          {matchedSkills.map((skill) => (
            <span className="matched-skill" key={skill}>
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="recommendation-skills">
        <strong>Skills to Improve</strong>

        <div className="skill-tags">
          {missingSkills.length > 0 ? (
            missingSkills.map((skill) => (
              <span className="missing-skill" key={skill}>
                {skill}
              </span>
            ))
          ) : (
            <span className="matched-skill">
              All required skills matched!
            </span>
          )}
        </div>
      </div>
    </div>
  );
})}
                </div>
              )}
            </section>

            <DataSection
              title="Available Careers"
              items={careers}
            />

            {/* PERSONALIZED RECOMMENDED COURSES */}
<section className="data-section">
  <div className="section-heading">
    <span>PERSONALIZED LEARNING</span>
    <h2>Courses Recommended For You</h2>
    <p>Learn the missing skills needed for your career goals.</p>
  </div>

  {recommendedCourses.length === 0 ? (
    <div className="feature-card">
      <h3>No Course Recommendations Yet</h3>
      <p>
        Add your skills to your profile and explore career
        recommendations to discover suitable courses.
      </p>
    </div>
  ) : (
    <div className="feature-grid">
      {recommendedCourses.map((item) => (
        <div
          className="feature-card recommendation-card"
          key={item.course.id}
        >
          <div className="feature-icon">📚</div>

          <h3>{item.course.title}</h3>

          <p>{item.course.description}</p>

          <p>
            <strong>Provider:</strong> {item.course.provider}
          </p>

          <p>
            <strong>Duration:</strong> {item.course.duration}
          </p>

          <div className="recommendation-skills">
            <strong>Skills You Can Learn</strong>

            <div className="skill-tags">
              {item.recommended_for.map((skill) => (
                <span
                  className="missing-skill"
                  key={skill}
                  style={{ display: 'inline-flex', margin: '4px', padding: '7px 12px' }} >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <Link
            to={`/course/${item.course.id}`}
            className="career-details-btn"
          >
            View Course Details →
          </Link>
        </div>
      ))}
    </div>
  )}
</section>

            <DataSection
              title="Recommended Courses"
              items={courses}
            />

            <JobSearch jobs={jobs} />
          </>
        )}
      </div>
    </div>
  );
}



function DataSection({ title, items }) {
  return (
    <section className="data-section">
      <h2>{title}</h2>

      {items.length === 0 ? (
        <p>No data available yet. Add records through Django Admin.</p>
      ) : (
        <div className="feature-grid">
          {items.map((item) => (
            <div className="feature-card" key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>

              {item.company && <p>Company: {item.company}</p>}
              {item.provider && <p>Provider: {item.provider}</p>}
              {item.location && <p>Location: {item.location}</p>}

              {item.average_salary && (
                <p>Salary: {item.average_salary}</p>
              )}

              {item.salary && <p>Salary: {item.salary}</p>}

              {item.course_url && (
                <a href={item.course_url} target="_blank" rel="noreferrer">
                  Explore Course →
                </a>
              )}

              {item.provider && (
                <Link to={`/course/${item.id}`} className="primary-button">
                  View Course Details →
                </Link>
              )}

              {item.average_salary && (
                <Link to={`/career/${item.id}`} className="primary-button">
                  View Career Details →
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="*" element={<Navigate to="/" />} />
      <Route path="/career/:id" element={<CareerDetails />} />
      <Route path="/course/:id" element={<CourseDetails />} />
      <Route path="/job/:id" element={<JobDetails />} />
      <Route path="/my-applications" element={<MyApplications />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/jobs" element={<AdminJobs />} />
      <Route path="/admin/students" element={<AdminStudents />} />
      <Route path="/admin/courses" element={<AdminCourses />} />
      <Route path="/admin/careers" element={<AdminCareers />} />
    </Routes>
  );
}
