import secrets


def generate_otp(length: int = 6) -> str:
    """
    Generate a secure numeric OTP.

    The `secrets` module is used instead of `random` because OTPs are
    security-sensitive and should be difficult to predict.
    """
    if length <= 0:
        raise ValueError("OTP length must be greater than 0.")

    digits = "0123456789"
    return "".join(secrets.choice(digits) for _ in range(length))