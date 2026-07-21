import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

const PRIMARY_COLOR = "#8A2BE2";
const VERIFY_OTP_URL = "http://127.0.0.1:8000/api/accounts/otp/verify/";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const textFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 3,
    "& fieldset": {
      borderColor: "#ddd",
    },
    "&:hover fieldset": {
      borderColor: PRIMARY_COLOR,
    },
    "&.Mui-focused fieldset": {
      borderColor: PRIMARY_COLOR,
      borderWidth: 2,
    },
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: PRIMARY_COLOR,
  },
};

/**
 * Returns a readable backend error message.
 * This supports common Django REST Framework response formats.
 */
const getApiErrorMessage = (error, fallbackMessage) => {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.detail ||
    error?.response?.data?.message ||
    fallbackMessage
  );
};

/**
 * VerifyOTP
 * ----------------------------
 * Verifies the OTP sent to the user's email during password reset.
 * On success, the verified email and OTP are passed to the reset-password page.
 */
const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const initialEmail = useMemo(() => {
    return location.state?.email || "";
  }, [location.state]);

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");

  const [emailError, setEmailError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [formError, setFormError] = useState("");

  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    let isValid = true;

    const trimmedEmail = email.trim();
    const trimmedOtp = otp.trim();

    setEmailError("");
    setOtpError("");
    setFormError("");

    if (!trimmedEmail) {
      setEmailError("Please enter your email address.");
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      isValid = false;
    }

    if (!trimmedOtp) {
      setOtpError("Please enter the OTP.");
      isValid = false;
    } else if (!/^\d{4,6}$/.test(trimmedOtp)) {
      setOtpError("OTP must be 4 to 6 digits.");
      isValid = false;
    }

    return isValid;
  };

  /**
   * Verifies the OTP with the backend.
   * The API payload is preserved: email and otp.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setFormError("");

      const trimmedEmail = email.trim();
      const trimmedOtp = otp.trim();

      const response = await axios.post(VERIFY_OTP_URL, {
        email: trimmedEmail,
        otp: trimmedOtp,
      });

      toast.success(response.data.message || "OTP verified successfully!");

      navigate("/reset-password", {
        state: {
          email: trimmedEmail,
          otp: trimmedOtp,
        },
      });
    } catch (error) {
      console.error("OTP verification error:", error);

      const message = getApiErrorMessage(
        error,
        "Invalid or expired OTP. Please try again."
      );

      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, "");

    setOtp(digitsOnly);

    if (otpError) {
      setOtpError("");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #f3e8ff, #faf5ff)",
        px: 2,
        py: { xs: 4, sm: 6 },
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={4}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            bgcolor: "#fff",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          }}
        >
          <Stack spacing={3}>
            <Box textAlign="center">
              <Typography
                variant="h4"
                component="h1"
                fontWeight={800}
                sx={{
                  color: PRIMARY_COLOR,
                  fontSize: { xs: "1.8rem", sm: "2.3rem" },
                }}
              >
                Verify OTP
              </Typography>

              <Typography variant="body2" color="text.secondary" mt={1}>
                Enter the OTP sent to your registered email address.
              </Typography>
            </Box>

            {formError && (
              <Alert
                severity="error"
                sx={{ borderRadius: 2 }}
                onClose={() => setFormError("")}
              >
                {formError}
              </Alert>
            )}

            {!initialEmail && (
              <Alert severity="info" sx={{ borderRadius: 2 }}>
                Email was not received from the previous page. Please enter your
                registered email manually.
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.5}>
                <TextField
                  fullWidth
                  type="email"
                  label="Email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);

                    if (emailError) {
                      setEmailError("");
                    }
                  }}
                  disabled={loading}
                  error={Boolean(emailError)}
                  helperText={emailError || " "}
                  autoComplete="email"
                  sx={textFieldSx}
                />

                <TextField
                  fullWidth
                  type="text"
                  label="OTP"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={handleOtpChange}
                  disabled={loading}
                  error={Boolean(otpError)}
                  helperText={otpError || " "}
                  autoComplete="one-time-code"
                  inputProps={{
                    maxLength: 6,
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                  }}
                  sx={textFieldSx}
                />

                <Button
                  fullWidth
                  type="submit"
                  disabled={loading}
                  variant="contained"
                  startIcon={
                    loading ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : null
                  }
                  sx={{
                    py: 1.5,
                    fontWeight: 800,
                    fontSize: "1rem",
                    borderRadius: 3,
                    textTransform: "none",
                    background: `linear-gradient(90deg, ${PRIMARY_COLOR}, #6a0dad)`,
                    color: "#fff",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      background: `linear-gradient(90deg, #6a0dad, ${PRIMARY_COLOR})`,
                    },
                  }}
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </Button>
              </Stack>
            </Box>

            <Typography
              align="center"
              sx={{ fontSize: { xs: "0.9rem", sm: "1rem" } }}
            >
              Didn&apos;t receive OTP?

              <Link
                component={RouterLink}
                to="/forget-password"
                sx={{
                  ml: 1,
                  color: PRIMARY_COLOR,
                  fontWeight: 800,
                  textDecoration: "none",
                  "&:hover": {
                    textDecoration: "underline",
                  },
                }}
              >
                Resend OTP
              </Link>
            </Typography>
          </Stack>
        </Paper>

        <ToastContainer position="top-right" autoClose={4000} />
      </Container>
    </Box>
  );
};

export default VerifyOTP;