from django.contrib import admin
from .models import Career, Course, Job


@admin.register(Career)
class CareerAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'average_salary', 'growth')
    search_fields = ('title', 'required_skills')


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'provider', 'duration')
    search_fields = ('title', 'provider', 'skills')


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'company', 'location', 'job_type', 'posted_at')
    search_fields = ('title', 'company', 'location')
    list_filter = ('job_type', 'location')

