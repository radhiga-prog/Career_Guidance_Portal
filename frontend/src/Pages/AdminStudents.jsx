import { useEffect, useState } from 'react';
import {
  getAdminStudents,
  editAdminStudent,
  updateAdminStudentStatus
} from '../services/api';

const emptyForm = {
  full_name: '',
  email: '',
  phone: '',
  education: '',
  skills: '',
  interests: '',
  career_goal: ''
};

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadStudents = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getAdminStudents(search);
      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.status === 403
          ? 'Admin access only.'
          : 'Unable to load students.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents();
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // OPEN EDIT FORM
  const openEditForm = (student) => {
    setEditingStudent(student);

    setEditForm({
      full_name: student.full_name || '',
      email: student.email || '',
      phone: student.phone || '',
      education: student.education || '',
      skills: student.skills || '',
      interests: student.interests || '',
      career_goal: student.career_goal || ''
    });
  };

  // UPDATE FORM INPUTS
  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // SAVE STUDENT
  const handleSaveStudent = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      await editAdminStudent(editingStudent.id, editForm);

      alert('Student profile updated successfully!');

      setEditingStudent(null);
      await loadStudents();
    } catch (err) {
      alert(
        err.response?.data?.error ||
        'Unable to update student profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  // ACTIVATE / DEACTIVATE
  const handleStudentStatus = async (student) => {
    const newStatus = !student.is_active;

    const message = newStatus
      ? `Activate ${student.username}'s account?`
      : `Deactivate ${student.username}'s account?`;

    if (!window.confirm(message)) {
      return;
    }

    try {
      await updateAdminStudentStatus(student.id, newStatus);

      alert(
        newStatus
          ? 'Student account activated successfully!'
          : 'Student account deactivated successfully!'
      );

      await loadStudents();
    } catch (err) {
      alert(
        err.response?.data?.error ||
        'Unable to update student status.'
      );
    }
  };

  return (
    <div className="student-management">

      {/* PAGE HEADER */}
      <div className="mb-4">
        <h2>Student Management</h2>
        <p className="subtitle">
          View and manage registered student accounts.
        </p>
      </div>

      {/* SEARCH AND COUNT */}
      <div className="student-search-card">
        <div className="row align-items-center g-3">

          <div className="col-md-8">
            <input
              type="text"
              className="form-control student-search"
              placeholder="Search by student username or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="col-md-4">
            <div className="student-count-card mb-0">
              <h5>Total Students</h5>
              <h3>{students.length}</h3>
            </div>
          </div>

        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="alert alert-danger rounded-3">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="student-table-card text-center">
          <div className="spinner-border text-primary mb-3" />
          <p className="text-muted mb-0">
            Loading students...
          </p>
        </div>
      ) : !error && students.length === 0 ? (

        <div className="student-table-card student-empty">
          <h5>No students found</h5>
          <p className="mb-0">
            Try another search.
          </p>
        </div>

      ) : !error && (

        /* STUDENT TABLE */
        <div className="student-table-card">

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">
              Registered Students
            </h5>

            <span className="badge rounded-pill text-bg-light">
              {students.length} Students
            </span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle">

              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Education</th>
                  <th>Account</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>

                    <td>
                      <div className="d-flex align-items-center">
                        <div className="student-avatar">
                          {(student.full_name || student.username || 'S')
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {student.full_name || student.username}
                          </strong>
                          <br />
                          <small className="text-muted">
                            @{student.username}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{student.email}</td>

                    <td>
                      {student.education || 'Not provided'}
                    </td>

                    <td>
                      <span
                        className={`student-status ${
                          student.is_active ? 'active' : 'inactive'
                        }`}
                      >
                        {student.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td>
                      <div className="d-flex flex-wrap gap-2">

                        <button
                          className="student-view-btn"
                          onClick={() => setSelectedStudent(student)}
                        >
                          View
                        </button>

                        <button
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => openEditForm(student)}
                        >
                          Edit
                        </button>

                        <button
                          className={`btn btn-sm ${
                            student.is_active
                              ? 'btn-outline-danger'
                              : 'btn-outline-success'
                          }`}
                          onClick={() => handleStudentStatus(student)}
                        >
                          {student.is_active ? 'Deactivate' : 'Activate'}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </div>
      )}

      {/* VIEW PROFILE MODAL */}
      {selectedStudent && (
        <div
          className="modal d-block student-modal"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedStudent(null)}
          style={{ backgroundColor: 'rgba(20, 10, 40, 0.55)' }}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-content">

              <div className="modal-header p-4">
                <div>
                  <h5 className="modal-title">Student Profile</h5>
                  <small className="text-muted">
                    Student account information
                  </small>
                </div>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedStudent(null)}
                />
              </div>

              <div className="modal-body p-4">

                <div className="text-center mb-4">
                  <div className="student-avatar mx-auto mb-2">
                    {(selectedStudent.full_name || selectedStudent.username || 'S')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <h5 className="fw-bold mb-1">
                    {selectedStudent.full_name || selectedStudent.username}
                  </h5>

                  <p className="text-muted">
                    @{selectedStudent.username}
                  </p>
                </div>

                <hr />

                <p><strong>Email:</strong> {selectedStudent.email}</p>
                <p><strong>Phone:</strong> {selectedStudent.phone || 'Not provided'}</p>
                <p><strong>Education:</strong> {selectedStudent.education || 'Not provided'}</p>
                <p><strong>Skills:</strong> {selectedStudent.skills || 'Not provided'}</p>
                <p><strong>Interests:</strong> {selectedStudent.interests || 'Not provided'}</p>
                <p><strong>Career Goal:</strong> {selectedStudent.career_goal || 'Not provided'}</p>

                <p>
                  <strong>Account Status:</strong>{' '}
                  {selectedStudent.is_active ? 'Active' : 'Inactive'}
                </p>

              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedStudent(null)}
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* EDIT STUDENT MODAL */}
      {editingStudent && (
        <div
          className="modal d-block student-modal"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(20, 10, 40, 0.55)' }}
          onClick={() => setEditingStudent(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-content">

              <form onSubmit={handleSaveStudent}>

                <div className="modal-header p-4">
                  <div>
                    <h5 className="modal-title">Edit Student</h5>
                    <small className="text-muted">
                      Update student information
                    </small>
                  </div>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setEditingStudent(null)}
                  />
                </div>

                <div className="modal-body p-4">

                  <div className="row g-3">

                    {[
                      { name: 'full_name', label: 'Full Name', type: 'text' },
                      { name: 'email', label: 'Email', type: 'email' },
                      { name: 'phone', label: 'Phone', type: 'text' },
                      { name: 'education', label: 'Education', type: 'text' },
                      { name: 'skills', label: 'Skills', type: 'textarea' },
                      { name: 'interests', label: 'Interests', type: 'textarea' },
                      { name: 'career_goal', label: 'Career Goal', type: 'text' }
                    ].map((field) => (
                      <div className="col-md-6" key={field.name}>
                        <label className="form-label fw-semibold">
                          {field.label}
                        </label>

                        {field.type === 'textarea' ? (
                          <textarea
                            className="form-control"
                            rows="3"
                            name={field.name}
                            value={editForm[field.name]}
                            onChange={handleEditChange}
                          />
                        ) : (
                          <input
                            type={field.type}
                            className="form-control"
                            name={field.name}
                            value={editForm[field.name]}
                            onChange={handleEditChange}
                          />
                        )}
                      </div>
                    ))}

                  </div>

                </div>

                <div className="modal-footer p-3">

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingStudent(null)}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>

                </div>

              </form>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
