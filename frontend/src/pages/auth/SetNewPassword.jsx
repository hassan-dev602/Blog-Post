import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

const PRIMARY_COLOR = "#8A2BE2";
const RESET_PASSWORD_URL = "http://127.0.0.1:8000/api/accounts/otp/reset/";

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
 * Supports common Django REST Framework response formats.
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
 * SetNewPassword
 * ----------------------------
 * Allows users to create a new password after OTP verification.
 * The email and OTP are expected from the previous route state.
 */
const SetNewPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const resetState = useMemo(() => location.state || {}, [location.state]);
  const { email, otp } = resetState;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [formError, setFormError] = useState("");

  const [loading, setLoading] = useState(false);

  const hasResetCredentials = Boolean(email && otp);

  const validateForm = () => {
    let isValid = true;

    setPasswordError("");
    setConfirmPasswordError("");
    setFormError("");

    if (!password) {
      setPasswordError("Please enter a new password.");
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      isValid = false;
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your new password.");
      isValid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      isValid = false;
    }

    if (!hasResetCredentials) {
      setFormError(
        "Password reset session is missing or expired. Please request a new OTP."
      );
      isValid = false;
    }

    return isValid;
  };

  /**
   * Sends the new password to the backend with the verified email and OTP.
   * The API payload is preserved: email, otp, and new_password.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setFormError("");

      const response = await axios.post(RESET_PASSWORD_URL, {
        email,
        otp,
        new_password: password,
      });

      toast.success(response.data.message || "Password reset successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (error) {
      console.error("Password reset error:", error);

      const message = getApiErrorMessage(
        error,
        "Something went wrong while resetting your password."
      );

      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePassword = () => {
    setShowPassword((previousValue) => !previousValue);
  };

  const handleToggleConfirmPassword = () => {
    setShowConfirmPassword((previousValue) => !previousValue);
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
                Set New Password
              </Typography>

              <Typography variant="body2" color="text.secondary" mt={1}>
                Create a strong new password for your account.
              </Typography>
            </Box>

            {!hasResetCredentials && (
              <Alert severity="warning" sx={{ borderRadius: 2 }}>
                Password reset information is missing. Please request a new OTP
                before setting a new password.
              </Alert>
            )}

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
                  label="New Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);

                    if (passwordError) {
                      setPasswordError("");
                    }
                  }}
                  disabled={loading || !hasResetCredentials}
                  error={Boolean(passwordError)}
                  helperText={passwordError || "Use at least 8 characters."}
                  autoComplete="new-password"
                  sx={textFieldSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleTogglePassword}
                          edge="end"
                          disabled={loading || !hasResetCredentials}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label="Confirm Password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);

                    if (confirmPasswordError) {
                      setConfirmPasswordError("");
                    }
                  }}
                  disabled={loading || !hasResetCredentials}
                  error={Boolean(confirmPasswordError)}
                  helperText={confirmPasswordError || " "}
                  autoComplete="new-password"
                  sx={textFieldSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleToggleConfirmPassword}
                          edge="end"
                          disabled={loading || !hasResetCredentials}
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                        >
                          {showConfirmPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  fullWidth
                  type="submit"
                  disabled={loading || !hasResetCredentials}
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
                  {loading ? "Updating..." : "Update Password"}
                </Button>
              </Stack>
            </Box>

            <Typography
              align="center"
              sx={{ fontSize: { xs: "0.9rem", sm: "1rem" } }}
            >
              Need a new OTP?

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
                Request again
              </Link>
            </Typography>
          </Stack>
        </Paper>

        <ToastContainer position="top-right" autoClose={4000} />
      </Container>
    </Box>
  );
};

export default SetNewPassword;