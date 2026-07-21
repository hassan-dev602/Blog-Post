import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";
import { AuthContext } from "../context/AuthContext";

/**
 * ProtectedRoute
 * ----------------------------
 * Blocks unauthenticated users from accessing private pages.
 * It waits until authentication is ready before deciding whether to render
 * the page or redirect the user.
 */
const ProtectedRoute = ({ children }) => {
  const { user, authReady } = useContext(AuthContext);
  const location = useLocation();

  /**
   * Show a small loading state while the app checks authentication.
   * This avoids a blank screen and prevents incorrect redirects during refresh.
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
   * If no authenticated user exists, redirect to the public route.
   * The current location is stored so it can be used later if login redirect
   * support is added.
   */
  if (!user) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;