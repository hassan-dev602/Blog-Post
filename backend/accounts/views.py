from smtplib import SMTPException

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from rest_framework import status
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import PasswordResetOTP, User
from .serializers import (
    LoginSerializer,
    LogoutUserSerializer,
    ResetPasswordSerializer,
    SendOTPSerializer,
    UserRegisterSerializer,
    VerifyOTPSerializer,
)
from .utils import generate_otp


class RegisterView(GenericAPIView):
    """
    Public endpoint for creating a new user account.

    The serializer handles validation and password hashing through the custom
    User manager. This view only prepares the final API response.
    """

    serializer_class = UserRegisterSerializer
    permission_classes = [AllowAny]

    def post(self, request) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        profile_image_url = None
        if user.profile_image:
            profile_image_url = request.build_absolute_uri(user.profile_image.url)

        user_data = {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "profile_image": profile_image_url,
        }

        return Response(
            {
                "data": user_data,
                "message": "Thanks for signing up!",
            },
            status=status.HTTP_201_CREATED,
        )


class LoginUserView(GenericAPIView):
    """
    Public endpoint for user login.

    On successful authentication, the serializer returns user data along with
    JWT access and refresh tokens.
    """

    serializer_class = LoginSerializer
    permission_classes = [AllowAny]

    def post(self, request) -> Response:
        serializer = self.get_serializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)

        return Response(
            {
                "data": serializer.validated_data,
                "message": "Login successful",
            },
            status=status.HTTP_200_OK,
        )


class LogoutApiView(GenericAPIView):
    """
    Protected endpoint for user logout.

    The refresh token is blacklisted so it cannot be used again to generate
    new access tokens.
    """

    serializer_class = LogoutUserSerializer
    permission_classes = [IsAuthenticated]

    def post(self, request) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"message": "Logout successful"},
            status=status.HTTP_200_OK,
        )


class SendPasswordResetOTP(GenericAPIView):
    """
    Public endpoint for requesting a password reset OTP.

    For security, this endpoint should not reveal whether the email exists.
    If the email exists, an OTP is generated and sent. If it does not exist,
    the same generic response is still returned.
    """

    serializer_class = SendOTPSerializer
    permission_classes = [AllowAny]

    def post(self, request) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        user = User.objects.filter(email=email).first()

        generic_success_message = {
            "message": "If an account with this email exists, an OTP has been sent."
        }

        # Do not reveal whether the email belongs to a registered user.
        if not user:
            return Response(generic_success_message, status=status.HTTP_200_OK)

        otp = generate_otp()

        try:
            with transaction.atomic():
                # Keep only one active OTP per user to avoid confusion.
                PasswordResetOTP.objects.filter(user=user).delete()
                otp_record = PasswordResetOTP.objects.create(user=user, otp=otp)

            sent_count = send_mail(
                subject="Password Reset OTP",
                message=(
                    f"Your OTP for password reset is: {otp}. "
                    "It is valid for 10 minutes."
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False,
            )

            if sent_count == 0:
                otp_record.delete()
                return Response(
                    {"error": "Unable to send OTP. Please try again later."},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )

        except SMTPException:
            # Remove the OTP if email delivery fails, so unused codes do not stay active.
            PasswordResetOTP.objects.filter(user=user, otp=otp, is_used=False).delete()

            return Response(
                {"error": "Unable to send OTP. Please try again later."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(generic_success_message, status=status.HTTP_200_OK)


class VerifyPasswordResetOTP(GenericAPIView):
    """
    Public endpoint for verifying a password reset OTP.

    The OTP must belong to the given email, must not be used, and must not be
    expired.
    """

    serializer_class = VerifyOTPSerializer
    permission_classes = [AllowAny]

    def post(self, request) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        otp = serializer.validated_data["otp"]

        user = User.objects.filter(email=email).first()
        if not user:
            return Response(
                {"error": "Invalid OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp_obj = (
            PasswordResetOTP.objects.filter(
                user=user,
                otp=otp,
                is_used=False,
            )
            .order_by("-created_at")
            .first()
        )

        if not otp_obj:
            return Response(
                {"error": "Invalid OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp_obj.is_expired():
            return Response(
                {"error": "OTP expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"message": "OTP verified successfully."},
            status=status.HTTP_200_OK,
        )


class ResetPasswordConfirm(GenericAPIView):
    """
    Public endpoint for setting a new password using a valid OTP.

    Password update and OTP usage update are saved inside one transaction so
    both changes succeed together or fail together.
    """

    serializer_class = ResetPasswordSerializer
    permission_classes = [AllowAny]

    def post(self, request) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        otp = serializer.validated_data["otp"]
        new_password = serializer.validated_data["new_password"]

        user = User.objects.filter(email=email).first()
        if not user:
            return Response(
                {"error": "Invalid OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp_obj = (
            PasswordResetOTP.objects.filter(
                user=user,
                otp=otp,
                is_used=False,
            )
            .order_by("-created_at")
            .first()
        )

        if not otp_obj:
            return Response(
                {"error": "Invalid OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp_obj.is_expired():
            return Response(
                {"error": "OTP expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            user.set_password(new_password)
            user.save(update_fields=["password"])

            otp_obj.is_used = True
            otp_obj.save(update_fields=["is_used"])

        return Response(
            {"message": "Password reset successfully."},
            status=status.HTTP_200_OK,
        )