import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../services/api';

export default function Profile() {
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    education: '',
    skills: '',
    interests: '',
    career_goal: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getProfile()
      .then((response) => {
        setForm({
          full_name: response.data.full_name || '',
          phone: response.data.phone || '',
          education: response.data.education || '',
          skills: response.data.skills || '',
          interests: response.data.interests || '',
          career_goal: response.data.career_goal || ''
        });
      })
      .catch(() => {
        setMessage('Unable to load profile.');
      })
      .finally(() => setLoading(false));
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
    setSaving(true);

    try {
      await updateProfile(form);
      setMessage('Profile updated successfully!');
      setSuccess(true);
    } catch {
      setMessage('Profile update failed. Please try again.');
      setSuccess(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="profile-loader"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  const fields = [
    { name: 'full_name', label: 'Full Name', placeholder: 'Enter your full name' },
    { name: 'phone', label: 'Phone Number', placeholder: 'Enter your phone number' },
    { name: 'education', label: 'Education', placeholder: 'e.g. B.Tech Information Technology' },
    { name: 'skills', label: 'Skills', placeholder: 'Python, React, Django, MySQL', wide: true },
    { name: 'interests', label: 'Interests', placeholder: 'e.g. Web Development, AI, Data Science' },
    { name: 'career_goal', label: 'Career Goal', placeholder: 'e.g. Python Full Stack Developer' }
  ];

  return (
    <div className="profile-page">
      <div className="profile-wrapper">

        <div className="profile-heading">
          <div className="profile-icon">✦</div>
          <span className="profile-eyebrow">YOUR CAREER JOURNEY</span>
          <h2>Build Your <span>Profile</span></h2>
          <p>Tell us about yourself to discover career paths that match your skills and interests.</p>
        </div>

        <form className="profile-card" onSubmit={handleSubmit}>
          <div className="profile-card-heading">
            <div>
              <h4>Student Information</h4>
              <p>Keep your details updated for better recommendations.</p>
            </div>
            <span className="profile-step">01 / 01</span>
          </div>

          {message && (
            <div className={`profile-message ${success ? 'success' : 'error'}`}>
              {success ? '✓' : '!'} {message}
            </div>
          )}

          <div className="profile-form-grid">
            {fields.map((field) => (
              <div
                className={`profile-field ${field.wide ? 'profile-field-wide' : ''}`}
                key={field.name}
              >
                <label htmlFor={field.name}>{field.label}</label>
                <input
                  id={field.name}
                  type="text"
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  required={field.name === 'full_name' || field.name === 'education'}
                />
              </div>
            ))}
          </div>

          <div className="profile-footer">
            <span>Your information helps personalize career matches.</span>
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile →'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
