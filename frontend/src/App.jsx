import React from "react";
import { Button, Container, Paper, Stack, Typography } from "@mui/material";
import { Link as RouterLink, Route, Routes } from "react-router-dom";

import Layout from "./layouts/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ForgetPassword from "./pages/auth/ForgetPassword";
import VerifyOTP from "./pages/auth/VerifyOTP";
import SetNewPassword from "./pages/auth/SetNewPassword";
import WriteBlog from "./pages/WriteBlog";
import Blogs from "./pages/Blogs";
import BlogDetails from "./pages/BlogDetails";

const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  FORGET_PASSWORD: "/forget-password",
  VERIFY_OTP: "/verify-otp",
  RESET_PASSWORD: "/reset-password",
  WRITE: "/write",
  BLOGS: "/blogs",
  BLOG_DETAILS: "/blogs/:id",
};

const PRIMARY_COLOR = "#8A2BE2";

/**
 * NotFoundPage
 * ----------------------------
 * Displays a clean fallback page when no route matches.
 * It is kept inside App.js because it is small and route-specific.
 */
const NotFoundPage = () => {
  return (
    <Container
      maxWidth="sm"
      sx={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: { xs: 2, sm: 3 },
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: "100%",
          p: { xs: 3, sm: 5 },
          borderRadius: 4,
          textAlign: "center",
        }}
      >
        <Stack spacing={2} alignItems="center">
          <Typography
            variant="h3"
            fontWeight={800}
            sx={{
              color: PRIMARY_COLOR,
              fontSize: { xs: "2.4rem", sm: "3rem" },
            }}
          >
            404
          </Typography>

          <Typography
            variant="h5"
            component="h1"
            fontWeight={700}
            sx={{ fontSize: { xs: "1.4rem", sm: "1.7rem" } }}
          >
            Page Not Found
          </Typography>

          <Typography variant="body2" color="text.secondary">
            The page you are looking for does not exist or may have been moved.
          </Typography>

          <Button
            component={RouterLink}
            to={ROUTES.HOME}
            variant="contained"
            sx={{
              mt: 1,
              bgcolor: PRIMARY_COLOR,
              borderRadius: "999px",
              px: 3,
              textTransform: "none",
              fontWeight: 700,
              "&:hover": {
                bgcolor: PRIMARY_COLOR,
                opacity: 0.9,
              },
            }}
          >
            Back to Home
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
};

/**
 * App
 * ----------------------------
 * Defines the main application routes.
 * PublicRoute protects guest-only pages, while ProtectedRoute restricts
 * private pages to authenticated users.
 */
const App = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Guest-only authentication routes. */}
        <Route
          path={ROUTES.LOGIN}
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path={ROUTES.SIGNUP}
          element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
          }
        />

        <Route
          path={ROUTES.FORGET_PASSWORD}
          element={
            <PublicRoute>
              <ForgetPassword />
            </PublicRoute>
          }
        />

        <Route
          path={ROUTES.VERIFY_OTP}
          element={
            <PublicRoute>
              <VerifyOTP />
            </PublicRoute>
          }
        />

        <Route
          path={ROUTES.RESET_PASSWORD}
          element={
            <PublicRoute>
              <SetNewPassword />
            </PublicRoute>
          }
        />

        {/* Public route available to all users. */}
        <Route path={ROUTES.HOME} element={<Home />} />

        {/* Authenticated user routes. */}
        <Route
          path={ROUTES.WRITE}
          element={
            <ProtectedRoute>
              <WriteBlog />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.BLOGS}
          element={
            <ProtectedRoute>
              <Blogs />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.BLOG_DETAILS}
          element={
            <ProtectedRoute>
              <BlogDetails />
            </ProtectedRoute>
          }
        />

        {/* Fallback route for unmatched URLs. */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default App;