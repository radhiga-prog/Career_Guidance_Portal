from django.contrib import admin
from .models import StudentProfile


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'full_name',
        'user',
        'phone',
        'education',
        'created_at'
    )

    search_fields = (
        'full_name',
        'user__username',
        'user__email'
    )

    list_filter = ('education',)

