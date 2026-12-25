from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    path('profile/', views.profile, name='profile'),

    # ADMIN - STUDENT LIST
    path(
        'admin/students/',
        views.admin_student_list,
        name='admin-student-list'
    ),

    # ADMIN - EDIT STUDENT
    path(
        'admin/students/<int:student_id>/edit/',
        views.admin_edit_student,
        name='admin-edit-student'
    ),

    # ADMIN - ACTIVATE / DEACTIVATE
    path(
        'admin/students/<int:student_id>/status/',
        views.admin_student_status,
        name='admin-student-status'
    ),
]
