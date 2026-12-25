# 🎯 Career Guidance Portal

A Full Stack Web Application built using **Python Django REST Framework and React.js** to help students discover suitable career paths, improve their skills, explore courses, and find job opportunities.

## 🚀 Project Overview

Career Guidance Portal helps students identify suitable career options based on their skills, interests, education, and career goals.

The application provides personalized career recommendations, skill gap analysis, course suggestions, and job application management through an interactive dashboard.

## ✨ Key Features

### 👨‍🎓 Student Features
- Student Registration and Login
- JWT Authentication
- Student Profile Management
- Personalized Career Recommendations
- Skill Matching Percentage
- Matched and Missing Skills Analysis
- Career Details with Salary and Growth Information
- Personalized Course Recommendations
- Course Details and Learning Resources
- Job Search and Job Applications
- My Applications Tracking

### 🛠️ Admin Features
- Admin Dashboard
- Total Students, Jobs, and Applications Statistics
- Manage Careers
- Manage Courses
- Manage Jobs
- View Student Information
- View and Manage Job Applications

### 🎨 UI Features
- Modern Dark Theme
- Responsive Design
- Premium Dashboard Interface
- Mobile-Friendly Layout
- Interactive Cards and Navigation

## 💻 Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Axios
- React Router

**Backend**
- Python
- Django
- Django REST Framework
- Simple JWT Authentication
- Django CORS Headers

**Database**
- SQLite

**Tools**
- Visual Studio Code
- Git
- GitHub
- Postman

## 📂 Project Structure

```text
Career_Guidance_Portal/
│
├── backend/
│   ├── accounts/
│   ├── config/
│   ├── manage.py
│   └── env/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/radhiga-prog/Career_Guidance_Portal.git
```

```bash
cd Career_Guidance_Portal
```

### 2. Backend Setup

```bash
cd backend
```

Create and activate virtual environment:

```bash
python -m venv env
```

```bash
env\Scripts\activate
```

Install backend dependencies:

```bash
pip install django djangorestframework django-cors-headers djangorestframework-simplejwt
```

Run migrations:

```bash
python manage.py migrate
```

Start Django server:

```bash
python manage.py runserver
```

Backend URL:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start React development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173/`

## 🔐 Authentication

The application uses JWT-based authentication to secure student accounts and protect authorized admin features.

## 🎯 Project Objective

To provide students with a centralized platform for career exploration, skill development, course discovery, and job opportunities.

## 👩‍💻 Developer

**Radhiga Sivakumar**

Python Full Stack Developer | Fresher

GitHub: [radhiga-prog](https://github.com/radhiga-prog)

---

⭐ If you find this project useful, feel free to explore the repository!
