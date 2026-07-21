import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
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
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PRIMARY_COLOR = "#8A2BE2";
const REGISTER_API_URL = "http://127.0.0.1:8000/api/accounts/register/";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialFormData = {
  username: "",
  email: "",
  password: "",
  password2: "",
};

const initialFieldErrors = {
  username: "",
  email: "",
  password: "",
  password2: "",
  profile_image: "",
};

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

/**
 * Converts backend validation responses into readable messages.
 * This supports common Django REST Framework error formats.
 */
const getBackendErrorMessages = (errorData) => {
  if (!errorData || typeof errorData !== "object") {
    return ["Something went wrong. Please try again."];
  }

  return Object.entries(errorData).flatMap(([field, value]) => {
    if (Array.isArray(value)) {
      return value.map((message) => `${field}: ${message}`);
    }

    return [`${field}: ${value}`];
  });
};

/**
 * Signup
 * ----------------------------
 * Registers a new user with profile image and account credentials.
 * The API payload uses multipart/form-data because profile_image is uploaded.
 */
const Signup = () => {
  const [formData, setFormData] = useState(initialFormData);

  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  const [fieldErrors, setFieldErrors] = useState(initialFieldErrors);
  const [formError, setFormError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  /**
   * Creates and cleans up the local avatar preview URL.
   * This prevents memory leaks when the user changes the selected image.
   */
  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [avatarFile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    if (fieldErrors[name]) {
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        [name]: "",
      }));
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        profile_image: "Please upload a valid image file.",
      }));
      return;
    }

    setAvatarFile(file);
    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      profile_image: "",
    }));
  };

  const validateForm = () => {
    const errors = { ...initialFieldErrors };
    let isValid = true;

    const username = formData.username.trim();
    const email = formData.email.trim();

    if (!avatarFile) {
      errors.profile_image = "Please upload a profile image.";
      isValid = false;
    }

    if (!username) {
      errors.username = "Please enter a username.";
      isValid = false;
    }

    if (!email) {
      errors.email = "Please enter an email address.";
      isValid = false;
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = "Please enter a valid email address.";
      isValid = false;
    }

    if (!formData.password) {
      errors.password = "Please enter a password.";
      isValid = false;
    } else if (formData.password.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
      isValid = false;
    }

    if (!formData.password2) {
      errors.password2 = "Please confirm your password.";
      isValid = false;
    } else if (formData.password !== formData.password2) {
      errors.password2 = "Passwords do not match.";
      isValid = false;
    }

    setFieldErrors(errors);
    setFormError("");

    return isValid;
  };

  /**
   * Submits registration data to the backend.
   * The field names are preserved to match the existing Django API.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setFormError("");

      const data = new FormData();

      data.append("username", formData.username.trim());
      data.append("email", formData.email.trim());
      data.append("password", formData.password);
      data.append("password2", formData.password2);
      data.append("profile_image", avatarFile);

      const response = await axios.post(REGISTER_API_URL, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(response.data.message || "Account created successfully!");

      setFormData(initialFormData);
      setAvatarFile(null);
      setFieldErrors(initialFieldErrors);
    } catch (error) {
      console.error("Signup error:", error.response?.data || error);

      const backendMessages = getBackendErrorMessages(error.response?.data);
      const firstMessage = backendMessages[0];

      setFormError(firstMessage);
      backendMessages.forEach((message) => toast.error(message));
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
          elevation={6}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 4,
            maxWidth: 540,
            mx: "auto",
            bgcolor: "#fff",
          }}
        >
          <Stack spacing={2.5}>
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
                Create your account and start publishing blogs.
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

            <Box display="flex" flexDirection="column" alignItems="center">
              <input
                hidden
                accept="image/*"
                type="file"
                id="avatar-upload"
                onChange={handleImageUpload}
                disabled={loading}
              />

              <label htmlFor="avatar-upload">
                <IconButton component="span" disabled={loading}>
                  <Avatar
                    src={avatarPreview || ""}
                    sx={{
                      width: 82,
                      height: 82,
                      bgcolor: PRIMARY_COLOR,
                      border: `3px solid ${PRIMARY_COLOR}`,
                    }}
                  >
                    {!avatarPreview && <AddAPhotoIcon />}
                  </Avatar>
                </IconButton>
              </label>

              <Typography variant="caption" color="text.secondary">
                Upload profile image
              </Typography>

              {fieldErrors.profile_image && (
                <Typography variant="caption" color="error" mt={0.5}>
                  {fieldErrors.profile_image}
                </Typography>
              )}
            </Box>

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter username"
                  disabled={loading}
                  error={Boolean(fieldErrors.username)}
                  helperText={fieldErrors.username || " "}
                  autoComplete="username"
                  sx={textFieldSx}
                />

                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  disabled={loading}
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email || " "}
                  autoComplete="email"
                  sx={textFieldSx}
                />

                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  disabled={loading}
                  error={Boolean(fieldErrors.password)}
                  helperText={
                    fieldErrors.password || "Use at least 8 characters."
                  }
                  autoComplete="new-password"
                  sx={textFieldSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleTogglePassword}
                          edge="end"
                          disabled={loading}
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
                  name="password2"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.password2}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  disabled={loading}
                  error={Boolean(fieldErrors.password2)}
                  helperText={fieldErrors.password2 || " "}
                  autoComplete="new-password"
                  sx={textFieldSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleToggleConfirmPassword}
                          edge="end"
                          disabled={loading}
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
                  variant="contained"
                  disabled={loading}
                  startIcon={
                    loading ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : null
                  }
                  sx={{
                    mt: 1,
                    py: 1.25,
                    fontWeight: 800,
                    bgcolor: PRIMARY_COLOR,
                    borderRadius: 3,
                    textTransform: "none",
                    "&:hover": {
                      bgcolor: "#6a1bbd",
                    },
                  }}
                >
                  {loading ? "Creating account..." : "Signup"}
                </Button>
              </Stack>
            </Box>

            <Typography
              align="center"
              sx={{ fontSize: { xs: "0.95rem", sm: "1rem" } }}
            >
              Already have an account?

              <Link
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
              </Link>
            </Typography>
          </Stack>
        </Paper>
      </Container>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
      />
    </Box>
  );
};

export default Signup;