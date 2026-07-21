from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken, TokenError

from .models import User


class UserRegisterSerializer(serializers.ModelSerializer):
    """
    Serializer for registering a new user.

    It validates password confirmation, applies Django password validation,
    and supports optional profile image upload.
    """

    profile_image = serializers.ImageField(required=False, allow_null=True)

    password = serializers.CharField(
        max_length=128,
        min_length=6,
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )

    password2 = serializers.CharField(
        max_length=128,
        min_length=6,
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )

    class Meta:
        model = User
        fields = (
            "profile_image",
            "username",
            "email",
            "password",
            "password2",
        )

    def validate_email(self, value):
        """
        Normalize email before saving the user.
        """
        return value.strip().lower()

    def validate_username(self, value):
        """
        Normalize username before saving the user.
        """
        return value.strip()

    def validate(self, attrs):
        password = attrs.get("password")
        password2 = attrs.get("password2")

        if password != password2:
            raise serializers.ValidationError(
                {"password": "Passwords do not match."}
            )

        validate_password(password)

        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data.pop("password2", None)

        return User.objects.create_user(
            email=validated_data["email"],
            username=validated_data["username"],
            password=password,
            profile_image=validated_data.get("profile_image"),
        )


class LoginSerializer(serializers.Serializer):
    """
    Serializer for email-based login.

    This version directly finds the user by email and checks the password.
    It avoids authentication backend mismatch issues with custom User models.
    """

    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )

    username = serializers.CharField(read_only=True)
    profile_image = serializers.SerializerMethodField()
    access_token = serializers.CharField(read_only=True)
    refresh_token = serializers.CharField(read_only=True)

    def get_profile_image(self, user):
        """
        Return absolute profile image URL if request context is available.
        """
        if not user.profile_image:
            return None

        request = self.context.get("request")
        image_url = user.profile_image.url

        if request:
            return request.build_absolute_uri(image_url)

        return image_url

    def validate(self, attrs):
        """
        Validate email and password, then return user data with JWT tokens.
        """
        email = attrs.get("email", "").strip().lower()
        password = attrs.get("password", "")

        user = User.objects.filter(email__iexact=email).first()

        if not user:
            raise serializers.ValidationError(
                {"detail": "Invalid email or password."}
            )

        if not user.check_password(password):
            raise serializers.ValidationError(
                {"detail": "Invalid email or password."}
            )

        if not user.is_active:
            raise serializers.ValidationError(
                {"detail": "This account is inactive."}
            )

        refresh_token = RefreshToken.for_user(user)

        return {
            "id": user.id,
            "email": user.email,
            "username": user.username,
            "profile_image": self.get_profile_image(user),
            "access_token": str(refresh_token.access_token),
            "refresh_token": str(refresh_token),
        }


class LogoutUserSerializer(serializers.Serializer):
    """
    Serializer for logging out a user by blacklisting the refresh token.
    """

    refresh_token = serializers.CharField(write_only=True)

    default_error_messages = {
        "bad_token": "Token is expired or invalid.",
    }

    def validate(self, attrs):
        self.token = attrs.get("refresh_token")

        if not self.token:
            raise serializers.ValidationError(
                {"refresh_token": "Refresh token is required."}
            )

        return attrs

    def save(self, **kwargs):
        try:
            token = RefreshToken(self.token)
            token.blacklist()
        except TokenError as exc:
            raise serializers.ValidationError(
                {"refresh_token": self.error_messages["bad_token"]}
            ) from exc


class SendOTPSerializer(serializers.Serializer):
    """
    Serializer for requesting a password reset OTP.
    """

    email = serializers.EmailField()

    def validate_email(self, value):
        return value.strip().lower()


class VerifyOTPSerializer(serializers.Serializer):
    """
    Serializer for verifying a password reset OTP.
    """

    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6, min_length=6)

    def validate_email(self, value):
        return value.strip().lower()

    def validate_otp(self, value):
        if not value.isdigit():
            raise serializers.ValidationError("OTP must contain only digits.")

        return value


class ResetPasswordSerializer(serializers.Serializer):
    """
    Serializer for resetting a user's password using a verified OTP.
    """

    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6, min_length=6)

    new_password = serializers.CharField(
        min_length=6,
        max_length=128,
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )

    def validate_email(self, value):
        return value.strip().lower()

    def validate_otp(self, value):
        if not value.isdigit():
            raise serializers.ValidationError("OTP must contain only digits.")

        return value

    def validate_new_password(self, value):
        validate_password(value)
        return value