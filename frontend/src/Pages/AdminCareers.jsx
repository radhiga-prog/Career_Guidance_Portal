import { useEffect, useState } from 'react';
import {
  getCareers,
  addCareer,
  editCareer,
  deleteCareer
} from '../services/api';

function AdminCareers() {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const emptyForm = {
    title: '',
    description: '',
    required_skills: '',
    average_salary: '',
    growth: ''
  };

  const [formData, setFormData] = useState(emptyForm);

  // LOAD CAREERS
  const loadCareers = async () => {
    try {
      const response = await getCareers();
      setCareers(response.data);
    } catch (error) {
      setMessage('Unable to load careers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCareers();
  }, []);

  // FORM CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // RESET FORM
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // ADD / EDIT CAREER
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const careerData = {
        ...formData,
        average_salary: Number(formData.average_salary)
      };

      if (editingId) {
        await editCareer(editingId, careerData);
        setMessage('Career updated successfully!');
      } else {
        await addCareer(careerData);
        setMessage('Career added successfully!');
      }

      resetForm();
      await loadCareers();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to save career. Please check the details.'
      );
    }
  };

  // EDIT CAREER
  const handleEdit = (career) => {
    setFormData({
      title: career.title || '',
      description: career.description || '',
      required_skills: career.required_skills || '',
      average_salary: career.average_salary || '',
      growth: career.growth || ''
    });

    setEditingId(career.id);
    setShowForm(true);
    setMessage('');
  };

  // DELETE CAREER
  const handleDelete = async (careerId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this career?'
    );

    if (!confirmed) return;

    try {
      await deleteCareer(careerId);
      setMessage('Career deleted successfully!');
      await loadCareers();
    } catch (error) {
      setMessage('Unable to delete career.');
    }
  };

  // SEARCH CAREERS
  const filteredCareers = careers.filter((career) =>
    `${career.title} ${career.required_skills}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // CAREER ANALYTICS
  const averageSalary =
    careers.length > 0
      ? (
          careers.reduce(
            (total, career) =>
              total + Number(career.average_salary || 0),
            0
          ) / careers.length
        ).toFixed(1)
      : 0;

  const highGrowthCareers = careers.filter((career) =>
    String(career.growth || '').toLowerCase().includes('high')
  ).length;

  const mediumGrowthCareers = careers.filter((career) =>
    String(career.growth || '').toLowerCase().includes('medium')
  ).length;

  const lowGrowthCareers = careers.filter((career) =>
    String(career.growth || '').toLowerCase().includes('low')
  ).length;

  return (
    <div className="admin-careers-page">

      {/* HEADER */}
      <div className="admin-careers-header">
        <div>
          <span className="admin-careers-label">
            ADMIN PANEL
          </span>

          <h1>Career Management</h1>

          <p>
            Manage career paths, skills, salary and growth opportunities.
          </p>
        </div>

        <button
          className="career-add-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setMessage('');
          }}
        >
          + Add New Career
        </button>
      </div>

      {/* MESSAGE */}
      {message && (
        <div className="career-message">
          {message}
        </div>
      )}

      {/* ANALYTICS CARDS */}
      <div className="career-stats">

        <div className="career-stat-card">
          <span>Total Careers</span>
          <h2>{careers.length}</h2>
          <small>Available career paths</small>
        </div>

        <div className="career-stat-card">
          <span>Average Salary</span>
          <h2>{averageSalary} LPA</h2>
          <small>Average across all careers</small>
        </div>

        <div className="career-stat-card">
          <span>High Growth Careers</span>
          <h2>{highGrowthCareers}</h2>
          <small>High growth opportunities</small>
        </div>

        <div className="career-stat-card">
          <span>Medium Growth</span>
          <h2>{mediumGrowthCareers}</h2>
          <small>Medium growth opportunities</small>
        </div>

        <div className="career-stat-card">
          <span>Low Growth</span>
          <h2>{lowGrowthCareers}</h2>
          <small>Low growth opportunities</small>
        </div>

        <div className="career-stat-card">
          <span>Search Results</span>
          <h2>{filteredCareers.length}</h2>
          <small>Matching careers</small>
        </div>

      </div>


{/* SALARY ANALYTICS CHART */}
<div className="career-form-card career-analytics-chart">
  <h2>Career-wise Salary Comparison</h2>
  <p>Average salary comparison across career paths (LPA).</p>

  {careers.length === 0 ? (
    <p className="career-empty">No career data available.</p>
  ) : (
    <div className="salary-chart-list">
      {careers.map((career) => {
        const salary = Number(career.average_salary || 0);
        const maxSalary = Math.max(
          1,
          ...careers.map((item) =>
            Number(item.average_salary || 0)
          )
        );

        return (
          <div className="salary-chart-item" key={career.id}>
            <div className="salary-chart-label">
              <strong>{career.title}</strong>
              <span>{salary} LPA</span>
            </div>

            <div className="salary-chart-track">
              <div
                className="salary-chart-fill"
                style={{
                  width: `${(salary / maxSalary) * 100}%`
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  )}
</div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="career-form-card">

          <div className="career-form-heading">
            <h2>
              {editingId ? 'Edit Career' : 'Add New Career'}
            </h2>

            <button onClick={resetForm}>
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="career-form-grid">

              <div>
                <label>Career Title</label>

                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Python Full Stack Developer"
                  required
                />
              </div>

              <div>
                <label>Average Salary (LPA)</label>

                <input
                  type="number"
                  min="0"
                  step="0.1"
                  name="average_salary"
                  value={formData.average_salary}
                  onChange={handleChange}
                  placeholder="5.5"
                  required
                />
              </div>

              <div className="career-full-width">
                <label>Required Skills</label>

                <input
                  name="required_skills"
                  value={formData.required_skills}
                  onChange={handleChange}
                  placeholder="Python, Django, React, MySQL"
                  required
                />
              </div>

              <div className="career-full-width">
                <label>Career Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe this career path..."
                  rows="4"
                  required
                />
              </div>

              <div className="career-full-width">
                <label>Career Growth</label>

                <input
                  name="growth"
                  value={formData.growth}
                  onChange={handleChange}
                  placeholder="High growth opportunities"
                  required
                />
              </div>

            </div>

            <div className="career-form-actions">

              <button
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit">
                {editingId ? 'Update Career' : 'Save Career'}
              </button>

            </div>

          </form>
        </div>
      )}


{/* CAREER GROWTH ANALYTICS */}
<div className="career-form-card growth-analytics">
  <h2>Career Growth Analytics</h2>
  <p>Growth opportunities across available careers.</p>

  {careers.length === 0 ? (
    <p className="career-empty">No career data available.</p>
  ) : (
    <div className="growth-chart-list">
      {[
        {
          label: 'High Growth',
          count: highGrowthCareers,
          color: '#10b981'
        },
        {
          label: 'Medium Growth',
          count: mediumGrowthCareers,
          color: '#f59e0b'
        },
        {
          label: 'Low Growth',
          count: lowGrowthCareers,
          color: '#ef4444'
        }
      ].map((item) => {
        const percentage = (
          (item.count / careers.length) * 100
        ).toFixed(1);

        return (
          <div className="growth-chart-item" key={item.label}>
            <div className="growth-chart-label">
              <strong>{item.label}</strong>
              <span>
                {item.count} ({percentage}%)
              </span>
            </div>

            <div className="growth-chart-track">
              <div
                className="growth-chart-fill"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: item.color
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  )}
</div>

      {/* CAREER LIST */}
      <div className="career-list-card">

        <div className="career-list-heading">

          <div>
            <h2>All Careers</h2>

            <p>
              View and manage available career paths.
            </p>
          </div>

          <input
            className="career-search"
            placeholder="Search careers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {loading ? (
          <p className="career-empty">
            Loading careers...
          </p>
        ) : filteredCareers.length === 0 ? (
          <div className="career-empty">
            No careers found. Add your first career!
          </div>
        ) : (

          <div className="career-table-wrapper">

            <table className="career-table">

              <thead>
                <tr>
                  <th>Career</th>
                  <th>Salary (LPA)</th>
                  <th>Growth</th>
                  <th>Required Skills</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredCareers.map((career) => (
                  <tr key={career.id}>

                    <td>
                      <strong>{career.title}</strong>
                      <small>{career.description}</small>
                    </td>

                    <td>{career.average_salary}</td>

                    <td>{career.growth}</td>

                    <td>{career.required_skills}</td>

                    <td>
                      <div className="career-actions">

                        <button
                          onClick={() => handleEdit(career)}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(career.id)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}

export default AdminCareers;
