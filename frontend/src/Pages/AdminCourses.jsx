
import { useEffect, useState } from 'react';
import {
  getCourses,
  addCourse,
  editCourse,
  deleteCourse
} from '../services/api';

function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    provider: '',
    description: '',
    skills: '',
    duration: '',
    course_url: ''
  });

  const loadCourses = async () => {
    try {
      const response = await getCourses();
      setCourses(response.data);
    } catch (error) {
      setMessage('Unable to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setFormData({
      title: '',
      provider: '',
      description: '',
      skills: '',
      duration: '',
      course_url: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await editCourse(editingId, formData);
        setMessage('Course updated successfully!');
      } else {
        await addCourse(formData);
        setMessage('Course added successfully!');
      }

      resetForm();
      await loadCourses();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to save course. Please check the entered details.'
      );
    }
  };

  const handleEdit = (course) => {
    setFormData({
      title: course.title || '',
      provider: course.provider || '',
      description: course.description || '',
      skills: course.skills || '',
      duration: course.duration || '',
      course_url: course.course_url || ''
    });

    setEditingId(course.id);
    setShowForm(true);
    setMessage('');
  };

  const handleDelete = async (courseId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this course?'
    );

    if (!confirmed) return;

    try {
      await deleteCourse(courseId);
      setMessage('Course deleted successfully!');
      await loadCourses();
    } catch (error) {
      setMessage('Unable to delete course.');
    }
  };

  const filteredCourses = courses.filter((course) =>
    `${course.title} ${course.provider} ${course.skills}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="admin-courses-page">
      <div className="admin-courses-header">
        <div>
          <span className="admin-courses-label">ADMIN PANEL</span>
          <h1>Course Management</h1>
          <p>Manage learning resources and skill development courses.</p>
        </div>

        <button
          className="course-add-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setMessage('');
          }}
        >
          + Add New Course
        </button>
      </div>

      {message && (
        <div className="course-message">{message}</div>
      )}

      <div className="course-stats">
        <div className="course-stat-card">
          <span>Total Courses</span>
          <h2>{courses.length}</h2>
        </div>

        <div className="course-stat-card">
          <span>Search Results</span>
          <h2>{filteredCourses.length}</h2>
        </div>
      </div>

      {showForm && (
        <div className="course-form-card">
          <div className="course-form-heading">
            <h2>{editingId ? 'Edit Course' : 'Add New Course'}</h2>
            <button onClick={resetForm}>✕</button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="course-form-grid">
              <div>
                <label>Course Title</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Python Full Stack Development"
                  required
                />
              </div>

              <div>
                <label>Course Provider</label>
                <input
                  name="provider"
                  value={formData.provider}
                  onChange={handleChange}
                  placeholder="Coursera / Udemy"
                  required
                />
              </div>

              <div>
                <label>Duration</label>
                <input
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="3 Months"
                  required
                />
              </div>

              <div>
                <label>Skills</label>
                <input
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="Python, Django, React"
                  required
                />
              </div>

              <div className="course-full-width">
                <label>Course Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe what students will learn..."
                  rows="4"
                  required
                />
              </div>

              <div className="course-full-width">
                <label>Course URL</label>
                <input
                  type="url"
                  name="course_url"
                  value={formData.course_url}
                  onChange={handleChange}
                  placeholder="https://example.com/course"
                  required
                />
              </div>
            </div>

            <div className="course-form-actions">
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit">
                {editingId ? 'Update Course' : 'Save Course'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="course-list-card">
        <div className="course-list-heading">
          <div>
            <h2>All Courses</h2>
            <p>View and manage available courses.</p>
          </div>

          <input
            className="course-search"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="course-empty">Loading courses...</p>
        ) : filteredCourses.length === 0 ? (
          <div className="course-empty">
            No courses found. Add your first course!
          </div>
        ) : (
          <div className="course-table-wrapper">
            <table className="course-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Provider</th>
                  <th>Duration</th>
                  <th>Skills</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <strong>{course.title}</strong>
                      <small>{course.description}</small>
                    </td>
                    <td>{course.provider}</td>
                    <td>{course.duration}</td>
                    <td>{course.skills}</td>
                    <td>
                      <div className="course-actions">
                        <button onClick={() => handleEdit(course)}>
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(course.id)}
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

export default AdminCourses;
