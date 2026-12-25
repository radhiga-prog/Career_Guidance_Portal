import axios from 'axios';

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');

  if (token && !config.url?.includes('accounts/login/')) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes('accounts/login/') &&
      !originalRequest.url.includes('accounts/token/refresh/')
    ) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refresh_token');

      if (!refreshToken) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(
          'http://127.0.0.1:8000/api/accounts/token/refresh/',
          { refresh: refreshToken }
        );

        const newAccessToken = response.data.access;

        localStorage.setItem('access_token', newAccessToken);

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return API(originalRequest);
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const registerUser = (data) =>
  API.post('accounts/register/', data);

export const loginUser = (data) =>
  API.post('accounts/login/', data);

export const getProfile = () =>
  API.get('accounts/profile/');

export const updateProfile = (data) =>
  API.put('accounts/profile/', data);

export const getCareers = () =>
  API.get('careers/');

export const getCourses = () =>
  API.get('courses/');

export const getRecommendedCourses = () =>
  API.get('recommended-courses/');

export const getJobs = () =>
  API.get('jobs/');

export const getRecommendations = () =>
  API.get('recommendations/');

export const applyForJob = (jobId) =>
  API.post('apply/', { job_id: jobId });

export const getMyApplications = () =>
  API.get('my-applications/');

export const getAdminApplications = () =>
  API.get('admin/applications/');

export const updateApplicationStatus = (applicationId, newStatus) =>
  API.patch(`admin/applications/${applicationId}/status/`, {
    status: newStatus
  });

// Admin Job Management

export const addJob = (jobData) =>
  API.post('admin/jobs/add/', jobData);

export const editJob = (jobId, jobData) =>
  API.put(`admin/jobs/${jobId}/edit/`, jobData);

export const deleteJob = (jobId) =>
  API.delete(`admin/jobs/${jobId}/delete/`);

// Admin Dashboard Statistics
export const getAdminDashboardStats = () =>
  API.get('admin/statistics/');

// Admin Application Status Chart
export const getAdminApplicationStatusChart = () =>
  API.get('admin/application-status-chart/');

// Admin Student Management
export const getAdminStudents = (search = '') =>
  API.get(`accounts/admin/students/?search=${encodeURIComponent(search)}`);


// ADMIN - EDIT STUDENT
export const editAdminStudent = (studentId, studentData) =>
  API.put(`accounts/admin/students/${studentId}/edit/`, studentData);

// ADMIN - ACTIVATE / DEACTIVATE STUDENT
export const updateAdminStudentStatus = (studentId, isActive) =>
  API.patch(`accounts/admin/students/${studentId}/status/`, {
    is_active: isActive
  });

// ADMIN COURSE MANAGEMENT
export const addCourse = (courseData) =>
  API.post('admin/courses/add/', courseData);

export const editCourse = (courseId, courseData) =>
  API.put(`admin/courses/${courseId}/edit/`, courseData);

export const deleteCourse = (courseId) =>
  API.delete(`admin/courses/${courseId}/delete/`);

// ADMIN CAREER MANAGEMENT

export const addCareer = (careerData) =>
  API.post('admin/careers/add/', careerData);

export const editCareer = (careerId, careerData) =>
  API.put(`admin/careers/${careerId}/edit/`, careerData);

export const deleteCareer = (careerId) =>
  API.delete(`admin/careers/${careerId}/delete/`);


export default API;
