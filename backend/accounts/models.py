
from django.db import models
from django.contrib.auth.models import User


class StudentProfile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='student_profile'
    )

    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15, blank=True)
    education = models.CharField(max_length=200)
    skills = models.TextField(blank=True)
    interests = models.TextField(blank=True)
    career_goal = models.CharField(max_length=200, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.full_name
