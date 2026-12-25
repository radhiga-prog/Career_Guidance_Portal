from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status

from .models import Career, Course, Job, JobApplication
from .serializers import (
    CareerSerializer,
    CourseSerializer,
    JobSerializer
)
from django.contrib.auth.models import User

# CAREER LIST
@api_view(['GET'])
@permission_classes([AllowAny])
def career_list(request):
    careers = Career.objects.all().order_by('title')
    serializer = CareerSerializer(careers, many=True)
    return Response(serializer.data)


# COURSE LIST
@api_view(['GET'])
@permission_classes([AllowAny])
def course_list(request):
    courses = Course.objects.all().order_by('title')
    serializer = CourseSerializer(courses, many=True)
    return Response(serializer.data)

# PERSONALIZED COURSE RECOMMENDATIONS
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recommended_courses(request):

    profile = getattr(request.user, 'student_profile', None)

    if not profile or not profile.skills.strip():
        return Response({
            "message": "Please add your skills to get course recommendations.",
            "recommended_courses": []
        })

    student_skills = {
        skill.strip().lower()
        for skill in profile.skills.split(',')
        if skill.strip()
    }

    missing_skills = set()

    careers = Career.objects.all()

    for career in careers:
        required_skills = {
            skill.strip().lower()
            for skill in career.required_skills.split(',')
            if skill.strip()
        }

        matched_skills = student_skills.intersection(required_skills)

        if matched_skills:
            missing_skills.update(required_skills - student_skills)

    courses = Course.objects.all()
    results = []

    for course in courses:
        course_skills = {
            skill.strip().lower()
            for skill in course.skills.split(',')
            if skill.strip()
        }

        matched_missing_skills = course_skills.intersection(
            missing_skills
        )

        if matched_missing_skills:
            results.append({
                "course": CourseSerializer(course).data,
                "recommended_for": sorted(matched_missing_skills)
            })

    return Response({
        "missing_skills": sorted(missing_skills),
        "recommended_courses": results
    })


# JOB LIST
@api_view(['GET'])
@permission_classes([AllowAny])
def job_list(request):
    jobs = Job.objects.all().order_by('-posted_at')
    serializer = JobSerializer(jobs, many=True)
    return Response(serializer.data)


# CAREER RECOMMENDATIONS
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def career_recommendations(request):
    profile = getattr(request.user, 'student_profile', None)

    if not profile or not profile.skills.strip():
        return Response({
            "message": "Please add your skills to get career recommendations.",
            "recommendations": []
        })

    student_skills = {
        skill.strip().lower()
        for skill in profile.skills.split(',')
        if skill.strip()
    }

    careers = Career.objects.all()
    results = []

    for career in careers:
        required_skills = {
            skill.strip().lower()
            for skill in career.required_skills.split(',')
            if skill.strip()
        }

        matched_skills = student_skills.intersection(required_skills)

        if matched_skills:
            results.append({
                "career": CareerSerializer(career).data,
                "matched_skills": sorted(matched_skills),
                "match_percentage": round(
                    len(matched_skills) / max(len(required_skills), 1) * 100
                )
            })

    results.sort(
        key=lambda item: item['match_percentage'],
        reverse=True
    )

    return Response({"recommendations": results})


# APPLY FOR JOB
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def apply_for_job(request):
    job_id = request.data.get('job_id')

    if not job_id:
        return Response(
            {"message": "Job ID is required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        job = Job.objects.get(id=job_id)
    except Job.DoesNotExist:
        return Response(
            {"message": "Job not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    application, created = JobApplication.objects.get_or_create(
        student=request.user,
        job=job
    )

    if not created:
        return Response(
            {"message": "You have already applied for this job."},
            status=status.HTTP_409_CONFLICT
        )

    return Response({
        "message": "Application submitted successfully!",
        "application": {
            "id": application.id,
            "job_title": job.title,
            "company": job.company,
            "status": application.status
        }
    }, status=status.HTTP_201_CREATED)


# MY APPLICATIONS
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_applications(request):
    applications = JobApplication.objects.filter(
        student=request.user
    ).select_related('job').order_by('-applied_at')

    data = []

    for application in applications:
        data.append({
            "id": application.id,
            "job_id": application.job.id,
            "job_title": application.job.title,
            "company": application.job.company,
            "location": application.job.location,
            "salary": application.job.salary,
            "status": application.status,
            "applied_at": application.applied_at
        })

    return Response(data)


# ADMIN APPLICATIONS
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_applications(request):
    applications = JobApplication.objects.select_related(
        'student', 'job'
    ).order_by('-applied_at')

    data = []

    for application in applications:
        data.append({
            "id": application.id,
            "student_name": application.student.username,
            "student_email": application.student.email,
            "job_title": application.job.title,
            "company": application.job.company,
            "location": application.job.location,
            "status": application.status,
            "applied_at": application.applied_at,
        })

    return Response(data)


# UPDATE APPLICATION STATUS
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def update_application_status(request, application_id):
    try:
        application = JobApplication.objects.get(id=application_id)
    except JobApplication.DoesNotExist:
        return Response(
            {"message": "Application not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    new_status = request.data.get('status')

    valid_statuses = [
        'Applied',
        'Under Review',
        'Shortlisted',
        'Rejected',
        'Selected'
    ]

    if new_status not in valid_statuses:
        return Response(
            {"message": "Invalid application status."},
            status=status.HTTP_400_BAD_REQUEST
        )

    application.status = new_status
    application.save(update_fields=['status'])

    return Response({
        "message": "Application status updated successfully.",
        "status": application.status
    })


# ADMIN - ADD JOB
@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_add_job(request):
    serializer = JobSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            {
                "message": "Job added successfully!",
                "job": serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ADMIN - EDIT JOB
@api_view(['PUT'])
@permission_classes([IsAdminUser])
def admin_edit_job(request, job_id):
    try:
        job = Job.objects.get(id=job_id)
    except Job.DoesNotExist:
        return Response(
            {"message": "Job not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = JobSerializer(job, data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response({
            "message": "Job updated successfully!",
            "job": serializer.data
        })

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ADMIN - DELETE JOB
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_job(request, job_id):
    try:
        job = Job.objects.get(id=job_id)
    except Job.DoesNotExist:
        return Response(
            {"message": "Job not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    job.delete()

    return Response({
        "message": "Job deleted successfully!"
    })

# ADMIN DASHBOARD STATISTICS
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_dashboard_stats(request):

    total_applications = JobApplication.objects.count()

    total_jobs = Job.objects.count()

    total_students = User.objects.filter(
        is_staff=False,
        is_superuser=False
    ).count()

    return Response({
        "total_applications": total_applications,
        "total_jobs": total_jobs,
        "total_students": total_students
    })


# ADMIN APPLICATION STATUS CHART
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_application_status_chart(request):

    statuses = [
        'Applied',
        'Under Review',
        'Shortlisted',
        'Rejected',
        'Selected'
    ]

    chart_data = []

    for application_status in statuses:
        count = JobApplication.objects.filter(
            status=application_status
        ).count()

        chart_data.append({
            "status": application_status,
            "count": count
        })

    return Response(chart_data)

# ADMIN - ADD COURSE
@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_add_course(request):
    serializer = CourseSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            {
                "message": "Course added successfully!",
                "course": serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ADMIN - EDIT COURSE
@api_view(['PUT'])
@permission_classes([IsAdminUser])
def admin_edit_course(request, course_id):
    try:
        course = Course.objects.get(id=course_id)
    except Course.DoesNotExist:
        return Response(
            {"message": "Course not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = CourseSerializer(course, data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response({
            "message": "Course updated successfully!",
            "course": serializer.data
        })

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ADMIN - DELETE COURSE
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_course(request, course_id):
    try:
        course = Course.objects.get(id=course_id)
    except Course.DoesNotExist:
        return Response(
            {"message": "Course not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    course.delete()

    return Response({
        "message": "Course deleted successfully!"
    })


# ADMIN - ADD CAREER
@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_add_career(request):
    serializer = CareerSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            {
                "message": "Career added successfully!",
                "career": serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ADMIN - EDIT CAREER
@api_view(['PUT'])
@permission_classes([IsAdminUser])
def admin_edit_career(request, career_id):
    try:
        career = Career.objects.get(id=career_id)
    except Career.DoesNotExist:
        return Response(
            {"message": "Career not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = CareerSerializer(career, data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response({
            "message": "Career updated successfully!",
            "career": serializer.data
        })

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ADMIN - DELETE CAREER
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_career(request, career_id):
    try:
        career = Career.objects.get(id=career_id)
    except Career.DoesNotExist:
        return Response(
            {"message": "Career not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    career.delete()

    return Response({
        "message": "Career deleted successfully!"
    })


