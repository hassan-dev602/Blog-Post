from django.urls import path

from .views import (
    LoginUserView,
    LogoutApiView,
    RegisterView,
    ResetPasswordConfirm,
    SendPasswordResetOTP,
    VerifyPasswordResetOTP,
)


app_name = "accounts"


urlpatterns = [
    # Authentication endpoints
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginUserView.as_view(), name="login"),
    path("logout/", LogoutApiView.as_view(), name="logout"),

    # Password reset OTP endpoints
    path("otp/send/", SendPasswordResetOTP.as_view(), name="send-otp"),
    path("otp/verify/", VerifyPasswordResetOTP.as_view(), name="verify-otp"),
    path("otp/reset/", ResetPasswordConfirm.as_view(), name="reset-password"),
]