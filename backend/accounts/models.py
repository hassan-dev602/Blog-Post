from datetime import timedelta

from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.managers import UserManager


# Central place for supported authentication providers.
# This makes it easier to validate or extend social login providers later.
AUTH_PROVIDERS = {
    "email": "email",
    "google": "google",
    "github": "github",
    "linkedin": "linkedin",
}


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom user model for email-based authentication.

    This model uses email as the main login field instead of Django's default
    username-based authentication. It also supports social authentication by
    storing the provider name in `auth_provider`.
    """

    id = models.BigAutoField(primary_key=True, editable=False)

    profile_image = models.ImageField(
        upload_to="profile_images/",
        blank=True,
        null=True,
        verbose_name=_("Profile Image"),
    )

    username = models.CharField(
        max_length=150,
        unique=True,
        verbose_name=_("Username"),
    )

    email = models.EmailField(
        max_length=255,
        unique=True,
        verbose_name=_("Email Address"),
    )

    first_name = models.CharField(
        max_length=100,
        blank=True,
        verbose_name=_("First Name"),
    )

    last_name = models.CharField(
        max_length=100,
        blank=True,
        verbose_name=_("Last Name"),
    )

    # Permission flags used by Django admin and authentication backends.
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    date_joined = models.DateTimeField(auto_now_add=True)
    last_login = models.DateTimeField(auto_now=True)

    auth_provider = models.CharField(
        max_length=50,
        default=AUTH_PROVIDERS["email"],
        verbose_name=_("Auth Provider"),
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    objects = UserManager()

    def __str__(self) -> str:
        return self.email

    @property
    def get_full_name(self) -> str:
        """
        Return the user's full name in title case.

        Kept as a property to avoid breaking existing serializers or frontend
        code that may already access `user.get_full_name`.
        """
        full_name = f"{self.first_name.title()} {self.last_name.title()}"
        return full_name.strip()

    def tokens(self) -> dict:
        """
        Generate JWT refresh and access tokens for the user.

        This helper is useful after login, registration, or social authentication
        when the API needs to return tokens in a consistent format.
        """
        refresh = RefreshToken.for_user(self)

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }


class PasswordResetOTP(models.Model):
    """
    Stores OTP codes used during the password reset process.

    Each OTP belongs to a user and should only be valid for a short time.
    The `is_used` flag prevents the same OTP from being reused after successful
    verification.
    """

    OTP_EXPIRY_MINUTES = 10

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="password_reset_otps",
    )

    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)

    def is_expired(self) -> bool:
        """
        Return True if the OTP is older than the allowed expiry time.
        """
        expiration_time = self.created_at + timedelta(minutes=self.OTP_EXPIRY_MINUTES)
        return timezone.now() > expiration_time

    def __str__(self) -> str:
        # Do not expose the actual OTP in admin, logs, or debug output.
        return f"Password reset OTP for {self.user.email}"