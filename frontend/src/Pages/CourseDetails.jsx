import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCourses } from '../services/api';

export default function CourseDetails() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCourses()
      .then((response) => {
        const selectedCourse = response.data.find(
          (item) => String(item.id) === String(id)
        );

        setCourse(selectedCourse || null);
      })
      .catch((error) => {
        console.error('Course loading error:', error);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="container py-5">Loading course details...</div>;
  }

  if (!course) {
    return (
      <div className="container py-5">
        <h2>Course not found</h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    );
  }

  const skills = course.skills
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
        <span className="hero-badge">LEARNING CENTER</span>

        <h1>{course.title}</h1>

        <p>{course.description}</p>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>Course Provider</h3>
            <p>{course.provider}</p>
          </div>

          <div className="feature-card">
            <h3>Duration</h3>
            <p>{course.duration}</p>
          </div>

          <div className="feature-card">
            <h3>Skills Covered</h3>
            <p>{skills.length} skills</p>
          </div>
        </div>

        <section className="data-section">
          <h2>What You Will Learn</h2>

          <div className="feature-grid">
            {skills.map((skill, index) => (
              <div className="feature-card" key={index}>
                <h3>✦ {skill}</h3>
              </div>
            ))}
          </div>
        </section>

        {course.course_url && (
          <a
            href={course.course_url}
            target="_blank"
            rel="noreferrer"
            className="primary-button"
          >
            Explore Course →
          </a>
        )}
      </main>
    </div>
  );
}
