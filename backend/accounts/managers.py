from django.contrib.auth.models import BaseUserManager
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.utils.translation import gettext_lazy as _


class UserManager(BaseUserManager):
    """
    Custom user manager for the project's custom User model.

    The User model uses email as the main login identifier instead of Django's
    default username-based authentication. This manager centralizes user and
    superuser creation logic so users are created consistently across the app,
    Django admin, and management commands.
    """

    use_in_migrations = True

    def validate_email_address(self, email: str) -> None:
        """
        Validate the email format before creating a user.

        Django's `validate_email` raises `ValidationError`, but manager methods
        usually raise `ValueError` for invalid user creation input.
        """
        try:
            validate_email(email)
        except ValidationError as exc:
            raise ValueError(_("Please enter a valid email address.")) from exc

    def create_user(
        self,
        email: str,
        username: str,
        password: str | None = None,
        **extra_fields,
    ):
        """
        Create and save a regular user.

        The password is always hashed using `set_password()` before saving.
        This method should be used by registration APIs, Django admin, and any
        internal logic that needs to create a normal user.
        """
        if not email:
            raise ValueError(_("An email address is required."))

        if not username:
            raise ValueError(_("A username is required."))

        if not password:
            raise ValueError(_("A password is required."))

        email = self.normalize_email(email)
        self.validate_email_address(email)

        user = self.model(
            email=email,
            username=username,
            **extra_fields,
        )

        # Never assign raw passwords directly. set_password() hashes it safely.
        user.set_password(password)
        user.save(using=self._db)

        return user

    def create_superuser(
        self,
        email: str,
        username: str,
        password: str | None = None,
        **extra_fields,
    ):
        """
        Create and save a superuser.

        Superusers must have both `is_staff=True` and `is_superuser=True`
        so they can access Django admin and have full permissions.
        """
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError(_("Superuser must have is_staff=True."))

        if extra_fields.get("is_superuser") is not True:
            raise ValueError(_("Superuser must have is_superuser=True."))

        return self.create_user(
            email=email,
            username=username,
            password=password,
            **extra_fields,
        )