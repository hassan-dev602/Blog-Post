import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";
import { AuthContext } from "../context/AuthContext";

/**
 * PublicRoute
 * ----------------------------
 * Prevents authenticated users from accessing public/auth pages
 * such as Login, Signup, or Forgot Password.
 */
const PublicRoute = ({ children }) => {
  const { user, authReady } = useContext(AuthContext);

  /**
   * Wait until authentication is fully checked.
   * This prevents flickering and avoids redirecting before the auth state is ready.
   */
  if (!authReady) {
    return (
      <Box
        sx={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          px: 2,
          textAlign: "center",
        }}
      >
        <CircularProgress size={34} />

        <Typography variant="body2" color="text.secondary">
          Checking your session...
        </Typography>
      </Box>
    );
  }

  /**
   * If a user is already logged in, prevent access to auth pages.
   * The redirect behavior is kept the same as the original component.
   */
  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PublicRoute;