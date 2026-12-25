
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCareers } from '../services/api';

export default function CareerDetails() {
  const { id } = useParams();

  const [career, setCareer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCareers()
      .then((response) => {
        const selectedCareer = response.data.find(
          (item) => String(item.id) === String(id)
        );

        setCareer(selectedCareer || null);
      })
      .catch((error) => {
        console.error('Career loading error:', error);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="container py-5">Loading career details...</div>;
  }

  if (!career) {
    return (
      <div className="container py-5">
        <h2>Career not found</h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    );
  }

  const skills = career.required_skills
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
        <span className="hero-badge">CAREER EXPLORER</span>

        <h1>{career.title}</h1>

        <p>{career.description}</p>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>Average Salary</h3>
            <p>{career.average_salary}</p>
          </div>

          <div className="feature-card">
            <h3>Growth Potential</h3>
            <p>{career.growth || 'Not specified'}</p>
          </div>

          <div className="feature-card">
            <h3>Required Skills</h3>
            <p>{skills.length} important skills</p>
          </div>
        </div>

        <section className="data-section">
          <h2>Skills You Need</h2>

          <div className="feature-grid">
            {skills.map((skill, index) => (
              <div className="feature-card" key={index}>
                <h3>✦ {skill}</h3>
              </div>
            ))}
          </div>
        </section>

        <Link to="/dashboard" className="primary-button">
          Explore More Careers →
        </Link>
      </main>
    </div>
  );
}
