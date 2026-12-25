from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status

from django.contrib.auth import authenticate
from django.contrib.auth.models import User

from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import RegisterSerializer, StudentProfileSerializer
from .models import StudentProfile


# STUDENT REGISTER
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        StudentProfile.objects.create(
            user=user,
            full_name=user.username,
            education=""
        )

        return Response(
            {"message": "Registration successful!"},
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# STUDENT LOGIN
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)

    if user is not None:
        refresh = RefreshToken.for_user(user)

        return Response({
            "message": "Login successful",
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "username": user.username
        })

    return Response(
        {"error": "Invalid username or password"},
        status=status.HTTP_401_UNAUTHORIZED
    )


# STUDENT PROFILE
@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile(request):
    student_profile, created = StudentProfile.objects.get_or_create(
        user=request.user,
        defaults={
            'full_name': request.user.username,
            'education': ''
        }
    )

    if request.method == 'GET':
        serializer = StudentProfileSerializer(student_profile)
        return Response(serializer.data)

    serializer = StudentProfileSerializer(
        student_profile,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ADMIN - STUDENT LIST
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_student_list(request):

    students = User.objects.filter(
        is_staff=False,
        is_superuser=False
    ).select_related('student_profile').order_by('-date_joined')

    search = request.GET.get('search', '')

    if search:
        students = students.filter(
            username__icontains=search
        ) | students.filter(
            email__icontains=search
        )

    data = []

    for student in students:
        profile, created = StudentProfile.objects.get_or_create(
            user=student,
            defaults={
                'full_name': student.username,
                'education': ''
            }
        )

        data.append({
            "id": student.id,
            "username": student.username,
            "email": student.email,
            "full_name": profile.full_name,
            "phone": profile.phone,
            "education": profile.education,
            "skills": profile.skills,
            "interests": profile.interests,
            "career_goal": profile.career_goal,
            "is_active": student.is_active,
            "date_joined": student.date_joined
        })

    return Response(data)


# ADMIN - EDIT STUDENT PROFILE
@api_view(['PUT'])
@permission_classes([IsAdminUser])
def admin_edit_student(request, student_id):

    try:
        student = User.objects.get(
            id=student_id,
            is_staff=False,
            is_superuser=False
        )
    except User.DoesNotExist:
        return Response(
            {"error": "Student not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    profile, created = StudentProfile.objects.get_or_create(
        user=student,
        defaults={
            'full_name': student.username,
            'education': ''
        }
    )

    email = request.data.get('email')

    if email is not None:
        student.email = email

    serializer = StudentProfileSerializer(
        profile,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():
        serializer.save()
        student.save()

        return Response({
            "message": "Student profile updated successfully",
            "email": student.email,
            **serializer.data
        })

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ADMIN - ACTIVATE / DEACTIVATE STUDENT
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_student_status(request, student_id):

    try:
        student = User.objects.get(
            id=student_id,
            is_staff=False,
            is_superuser=False
        )
    except User.DoesNotExist:
        return Response(
            {"error": "Student not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    is_active = request.data.get('is_active')

    if not isinstance(is_active, bool):
        return Response(
            {"error": "is_active must be true or false"},
            status=status.HTTP_400_BAD_REQUEST
        )

    student.is_active = is_active
    student.save(update_fields=['is_active'])

    return Response({
        "message": "Student account status updated successfully",
        "id": student.id,
        "is_active": student.is_active
    })
