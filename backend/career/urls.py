from django.urls import path
from . import views

urlpatterns = [
    path('careers/', views.career_list, name='career-list'),
    path('courses/', views.course_list, name='course-list'),
    path(
    'recommended-courses/',
    views.recommended_courses,
    name='recommended-courses'
    ),
    path('jobs/', views.job_list, name='job-list'),
    path('recommendations/', views.career_recommendations, name='career-recommendations'),

    path('apply/', views.apply_for_job, name='apply-for-job'),
    path('my-applications/', views.my_applications, name='my-applications'),

    # Admin Applications
    path('admin/applications/', views.admin_applications, name='admin-applications'),
    path(
        'admin/applications/<int:application_id>/status/',
        views.update_application_status,
        name='update-application-status'
    ),

    # Admin Job Management
    path('admin/jobs/add/', views.admin_add_job, name='admin-add-job'),
    path(
        'admin/jobs/<int:job_id>/edit/',
        views.admin_edit_job,
        name='admin-edit-job'
    ),
    path(
        'admin/jobs/<int:job_id>/delete/',
        views.admin_delete_job,
        name='admin-delete-job'
    ),

    path(
    'admin/statistics/',
    views.admin_dashboard_stats,
    name='admin-dashboard-stats'
    ),

    path(
    'admin/application-status-chart/',
    views.admin_application_status_chart,
    name='admin-application-status-chart'
    ),

    path('admin/courses/add/', views.admin_add_course, name='admin-add-course'),
    path('admin/courses/<int:course_id>/edit/', views.admin_edit_course, name='admin-edit-course'),
    path('admin/courses/<int:course_id>/delete/', views.admin_delete_course, name='admin-delete-course'),

    # Admin Career Management
    path('admin/careers/add/', views.admin_add_career, name='admin-add-career'),
    path('admin/careers/<int:career_id>/edit/', views.admin_edit_career, name='admin-edit-career'),
    path('admin/careers/<int:career_id>/delete/', views.admin_delete_career, name='admin-delete-career'),
   
]

