import React, { useContext } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";

import GuestNavBar from "../components/GuestNavBar";
import UserNavBar from "../components/UserNavBar";
import { AuthContext } from "../context/AuthContext";

/**
 * Routes where the global navbar should not be displayed.
 * Keeping this outside the component prevents the array from being recreated
 * on every render and makes future route changes easier.
 */
const HIDDEN_NAV_PATHS = [
  "/login",
  "/signup",
  "/forget-password",
  "/verify-otp",
  "/reset-password",
];

/**
 * Layout
 * ----------------------------
 * Provides the shared page structure for the app.
 * It renders the correct navbar based on authentication state and displays
 * nested routes through React Router's <Outlet />.
 */
const Layout = () => {
  const { user, authReady } = useContext(AuthContext);
  const location = useLocation();

  const shouldHideNavbar = HIDDEN_NAV_PATHS.includes(location.pathname);

  /**
   * Wait until authentication is restored before deciding which navbar to show.
   * This prevents a logged-in user from briefly seeing the guest navbar on refresh.
   */
  if (!authReady) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          px: 2,
          textAlign: "center",
        }}
      >
        <CircularProgress size={36} />

        <Typography variant="body2" color="text.secondary">
          Loading application...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      {!shouldHideNavbar && (user ? <UserNavBar /> : <GuestNavBar />)}

      {/* Main page content rendered from nested routes. */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: "100%",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;