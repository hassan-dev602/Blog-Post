import React, { useContext, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import axios from "axios";

import { AuthContext } from "../../context/AuthContext";
import "react-toastify/dist/ReactToastify.css";

const PRIMARY_COLOR = "#8A2BE2";
const LOGIN_API_URL = "http://127.0.0.1:8000/api/accounts/login/";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const textFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 3,
    "& fieldset": {
      borderColor: "#ccc",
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

const getApiErrorMessage = (error, fallbackMessage) => {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || fallbackMessage;
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  if (data.error) {
    return data.error;
  }

  if (data.message) {
    return data.message;
  }

  if (data.non_field_errors) {
    return Array.isArray(data.non_field_errors)
      ? data.non_field_errors.join(" ")
      : data.non_field_errors;
  }

  if (data.email) {
    return Array.isArray(data.email) ? data.email.join(" ") : data.email;
  }

  if (data.password) {
    return Array.isArray(data.password)
      ? data.password.join(" ")
      : data.password;
  }

  return fallbackMessage;
};

/**
 * Backend returns:
 * {
 *   data: {
 *     id,
 *     email,
 *     username,
 *     profile_image,
 *     access_token,
 *     refresh_token
 *   },
 *   message: "Login successful"
 * }
 *
 * This function converts access_token/refresh_token into access/refresh
 * so frontend protected API calls can use access token easily.
 */
const normalizeLoginResponse = (responseData) => {
  const authData = responseData?.data || {};

  return {
    ...authData,
    access: authData.access_token,
    refresh: authData.refresh_token,
    user: {
      id: authData.id,
      email: authData.email,
      username: authData.username,
      profile_image: authData.profile_image,
    },
  };
};

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");

  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const trimmedEmail = email.trim();
    let isValid = true;

    setEmailError("");
    setPasswordError("");
    setFormError("");

    if (!trimmedEmail) {
      setEmailError("Please enter your email address.");
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      isValid = false;
    }

    if (!password) {
      setPasswordError("Please enter your password.");
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setFormError("");

      const response = await axios.post(
        LOGIN_API_URL,
        {
          email: email.trim().toLowerCase(),
          password: password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const authData = normalizeLoginResponse(response.data);

      if (!authData.access) {
        throw new Error("Access token missing from backend response.");
      }

      if (!authData.refresh) {
        throw new Error("Refresh token missing from backend response.");
      }

      login(authData);

      toast.success(response.data?.message || "Login successful!");

      setTimeout(() => {
        navigate("/");
      }, 500);
    } catch (error) {
      console.error("Login error:", error);
      console.log("Backend error response:", error?.response?.data);

      const message = getApiErrorMessage(
        error,
        "Invalid email or password."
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
      <ToastContainer position="top-right" autoClose={4000} />

      <Container maxWidth="sm">
        <Paper
          elevation={6}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            bgcolor: "#fff",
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
                  fontSize: { xs: "2rem", sm: "2.4rem" },
                }}
              >
                BlogPost
              </Typography>

              <Typography variant="body2" color="text.secondary" mt={1}>
                Login to manage your blogs and continue writing.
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

            <Box component="form" onSubmit={handleLogin} noValidate>
              <Stack spacing={2.5}>
                <TextField
                  fullWidth
                  type="email"
                  label="Email"
                  placeholder="Enter your email"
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
                  type={showPassword ? "text" : "password"}
                  label="Password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);

                    if (passwordError) {
                      setPasswordError("");
                    }
                  }}
                  disabled={loading}
                  error={Boolean(passwordError)}
                  helperText={passwordError || " "}
                  autoComplete="current-password"
                  sx={textFieldSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleTogglePassword}
                          edge="end"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          disabled={loading}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Box textAlign="right">
                  <Link
                    component={RouterLink}
                    to="/forget-password"
                    underline="hover"
                    sx={{
                      color: PRIMARY_COLOR,
                      fontSize: 15,
                      fontWeight: 600,
                    }}
                  >
                    Forgot Password?
                  </Link>
                </Box>

                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  startIcon={
                    loading ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : null
                  }
                  sx={{
                    py: 1.35,
                    fontWeight: 800,
                    fontSize: "1rem",
                    bgcolor: PRIMARY_COLOR,
                    color: "#fff",
                    borderRadius: 3,
                    textTransform: "none",
                    "&:hover": {
                      bgcolor: PRIMARY_COLOR,
                      opacity: 0.9,
                    },
                  }}
                >
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </Stack>
            </Box>

            <Divider>OR</Divider>

            <Typography
              align="center"
              sx={{ fontSize: { xs: "0.95rem", sm: "1rem" } }}
            >
              Don&apos;t have an account?

              <Link
                component={RouterLink}
                to="/signup"
                sx={{
                  ml: 1,
                  color: PRIMARY_COLOR,
                  textDecoration: "none",
                  fontWeight: 800,
                  "&:hover": {
                    textDecoration: "underline",
                  },
                }}
              >
                Signup
              </Link>
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;