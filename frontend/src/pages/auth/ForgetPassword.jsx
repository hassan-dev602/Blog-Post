import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Link as MuiLink,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

const PRIMARY_COLOR = "#8A2BE2";
const SEND_OTP_URL = "http://127.0.0.1:8000/api/accounts/otp/send/";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Returns a readable API error message.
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
 * ForgetPassword
 * ----------------------------
 * Allows users to request a password reset OTP using their registered email.
 */
const ForgetPassword = () => {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const validateEmail = () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      return "Please enter your registered email.";
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return "Please enter a valid email address.";
    }

    return "";
  };

  /**
   * Sends the OTP request to the backend.
   * On success, the entered email is passed to the OTP verification page.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationMessage = validateEmail();

    if (validationMessage) {
      setEmailError(validationMessage);
      setFormError("");
      return;
    }

    try {
      setLoading(true);
      setEmailError("");
      setFormError("");

      const trimmedEmail = email.trim();

      const response = await axios.post(SEND_OTP_URL, {
        email: trimmedEmail,
      });

      toast.success(response.data.message || "OTP sent to your email!");

      navigate("/verify-otp", {
        state: { email: trimmedEmail },
      });
    } catch (error) {
      console.error("OTP request error:", error);

      const message = getApiErrorMessage(
        error,
        "This email is not registered or OTP could not be sent."
      );

      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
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
                Forgot Password
              </Typography>

              <Typography variant="body2" color="text.secondary" mt={1}>
                Enter your registered email address and we will send you an OTP
                to reset your password.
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

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.5}>
                <TextField
                  fullWidth
                  type="email"
                  label="Registered Email"
                  placeholder="example@email.com"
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
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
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
                  }}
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
                    py: 1.4,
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
                  {loading ? "Sending OTP..." : "Send OTP"}
                </Button>
              </Stack>
            </Box>

            <Typography
              align="center"
              sx={{ fontSize: { xs: "0.9rem", sm: "1rem" } }}
            >
              Remember your password?

              <MuiLink
                component={RouterLink}
                to="/login"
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
                Login
              </MuiLink>
            </Typography>
          </Stack>
        </Paper>

        <ToastContainer position="top-right" autoClose={4000} />
      </Container>
    </Box>
  );
};

export default ForgetPassword;