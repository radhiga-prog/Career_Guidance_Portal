from django.db import models
from django.contrib.auth.models import User


class Career(models.Model):
    title = models.CharField(max_length=150)
    description = models.TextField()
    required_skills = models.TextField()
    average_salary = models.CharField(max_length=100)
    growth = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.title


class Course(models.Model):
    title = models.CharField(max_length=200)
    provider = models.CharField(max_length=150)
    description = models.TextField()
    skills = models.TextField()
    duration = models.CharField(max_length=100)
    course_url = models.URLField(blank=True)

    def __str__(self):
        return self.title


class Job(models.Model):
    title = models.CharField(max_length=150)
    company = models.CharField(max_length=150)
    location = models.CharField(max_length=150)
    description = models.TextField()
    required_skills = models.TextField()
    salary = models.CharField(max_length=100, blank=True)
    job_type = models.CharField(max_length=100, default="Full Time")
    posted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class JobApplication(models.Model):
    STATUS_CHOICES = [
        ('Applied', 'Applied'),
        ('Under Review', 'Under Review'),
        ('Shortlisted', 'Shortlisted'),
        ('Rejected', 'Rejected'),
        ('Selected', 'Selected'),
    ]

    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='job_applications'
    )

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name='applications'
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default='Applied'
    )

    applied_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['student', 'job'],
                name='unique_student_job_application'
            )
        ]

    def __str__(self):
        return f"{self.student.username} - {self.job.title}"
