import React, { useCallback, useContext, useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import FolderIcon from "@mui/icons-material/Folder";
import LogoutIcon from "@mui/icons-material/Logout";

import { AuthContext } from "../context/AuthContext";

/**
 * Centralized brand color.
 * Keeping this value in one place makes future UI/theme updates easier.
 */
const PRIMARY_COLOR = "#8A2BE2";

const LOGOUT_URL = "http://localhost:8000/api/accounts/logout/";

const HIDDEN_NAV_PATHS = ["/login", "/signup", "/forget-password"];

const NAV_LINKS = [
  {
    label: "Write",
    icon: <EditIcon fontSize="small" />,
    path: "/write",
  },
  {
    label: "Blogs",
    icon: <FolderIcon fontSize="small" />,
    path: "/blogs",
  },
];

/**
 * Shared navigation button styles.
 * The active route receives a filled style, while inactive routes stay outlined.
 */
const getNavButtonSx = (isActive) => ({
  borderRadius: "999px",
  px: 2.5,
  minHeight: 42,
  color: isActive ? "#fff" : PRIMARY_COLOR,
  textTransform: "none",
  fontWeight: 600,
  border: `1.5px solid ${PRIMARY_COLOR}`,
  bgcolor: isActive ? PRIMARY_COLOR : "transparent",
  whiteSpace: "nowrap",
  "&:hover": {
    bgcolor: PRIMARY_COLOR,
    color: "#fff",
  },
});

/**
 * UserNavBar
 * ----------------------------
 * Navbar displayed for authenticated users.
 * Includes desktop navigation, mobile drawer navigation, avatar menu,
 * and logout handling connected to the backend API.
 */
const UserNavBar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const isAvatarMenuOpen = Boolean(anchorEl);
  const userInitial = user?.username?.trim()?.charAt(0)?.toUpperCase() || "U";

  const shouldHideNavbar = HIDDEN_NAV_PATHS.includes(location.pathname);

  const openDrawer = () => {
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  const openAvatarMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const closeAvatarMenu = () => {
    setAnchorEl(null);
  };

  /**
   * Logs the user out safely.
   * The backend call is attempted first, but the local auth state is cleared
   * in finally so the user is not stuck if the API request fails.
   */
  const handleLogout = useCallback(async () => {
    try {
      setIsLoggingOut(true);
      closeDrawer();
      closeAvatarMenu();

      const refreshToken = localStorage.getItem("refresh_token");

      if (refreshToken) {
        await axios.post(LOGOUT_URL, {
          refresh_token: refreshToken,
        });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      logout();
      setIsLoggingOut(false);
      navigate("/");
    }
  }, [logout, navigate]);

  if (shouldHideNavbar) return null;

  return (
    <>
      <AppBar
        position="sticky"
        elevation={4}
        sx={{
          bgcolor: "#fff",
          color: "#000",
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar
            disableGutters
            sx={{
              minHeight: { xs: 64, sm: 76 },
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            {/* Brand logo. Kept as a router link for fast client-side navigation. */}
            <Typography
              component={RouterLink}
              to="/"
              sx={{
                color: PRIMARY_COLOR,
                fontWeight: 800,
                fontSize: { xs: "1.45rem", sm: "1.8rem" },
                lineHeight: 1,
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              BlogPost
            </Typography>

            {/* Desktop navigation links. Hidden on mobile screens. */}
            <Stack
              direction="row"
              spacing={2}
              sx={{
                display: { xs: "none", sm: "flex" },
                flexGrow: 1,
                justifyContent: "center",
              }}
            >
              {NAV_LINKS.map((item) => {
                const isActive = location.pathname === item.path;

                return (
                  <Button
                    key={item.path}
                    component={RouterLink}
                    to={item.path}
                    startIcon={item.icon}
                    sx={getNavButtonSx(isActive)}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              {/* Mobile drawer button. Hidden on tablet and desktop screens. */}
              <IconButton
                onClick={openDrawer}
                aria-label="Open navigation menu"
                sx={{
                  display: { xs: "inline-flex", sm: "none" },
                  color: PRIMARY_COLOR,
                }}
              >
                <MenuIcon />
              </IconButton>

              {/* Avatar menu button for account actions. */}
              <IconButton
                onClick={openAvatarMenu}
                aria-label="Open user menu"
                aria-controls={isAvatarMenuOpen ? "user-menu" : undefined}
                aria-haspopup="true"
                aria-expanded={isAvatarMenuOpen ? "true" : undefined}
                sx={{ p: 0.5 }}
              >
                <Avatar
                  src={user?.profile_image || ""}
                  alt={user?.username || "User"}
                  sx={{
                    bgcolor: PRIMARY_COLOR,
                    width: { xs: 42, sm: 50 },
                    height: { xs: 42, sm: 50 },
                    fontSize: { xs: 18, sm: 22 },
                    fontWeight: 700,
                  }}
                >
                  {userInitial}
                </Avatar>
              </IconButton>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Avatar dropdown menu. */}
      <Menu
        id="user-menu"
        anchorEl={anchorEl}
        open={isAvatarMenuOpen}
        onClose={closeAvatarMenu}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem onClick={handleLogout} disabled={isLoggingOut}>
          <Stack direction="row" alignItems="center" spacing={1}>
            {isLoggingOut ? (
              <CircularProgress size={18} />
            ) : (
              <LogoutIcon fontSize="small" />
            )}

            <Typography variant="body2">
              {isLoggingOut ? "Logging out..." : "Logout"}
            </Typography>
          </Stack>
        </MenuItem>
      </Menu>

      {/* Mobile drawer navigation. */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={closeDrawer}
        ModalProps={{ keepMounted: true }}
        PaperProps={{
          sx: {
            width: { xs: "82vw", sm: 320 },
            maxWidth: 320,
          },
        }}
      >
        <Box
          sx={{
            height: "100%",
            p: 2,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 2 }}
          >
            <Typography
              component={RouterLink}
              to="/"
              onClick={closeDrawer}
              sx={{
                color: PRIMARY_COLOR,
                fontWeight: 800,
                fontSize: "1.4rem",
                textDecoration: "none",
              }}
            >
              BlogPost
            </Typography>

            <IconButton
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              sx={{ color: PRIMARY_COLOR }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>

          <Divider />

          <List disablePadding sx={{ py: 2 }}>
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === item.path;

              return (
                <ListItem key={item.path} disablePadding sx={{ mb: 1.5 }}>
                  <Button
                    fullWidth
                    component={RouterLink}
                    to={item.path}
                    startIcon={item.icon}
                    onClick={closeDrawer}
                    sx={{
                      ...getNavButtonSx(isActive),
                      justifyContent: "flex-start",
                      px: 2,
                    }}
                  >
                    {item.label}
                  </Button>
                </ListItem>
              );
            })}
          </List>

          <Box sx={{ flexGrow: 1 }} />

          <Divider sx={{ mb: 2 }} />

          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={
              isLoggingOut ? <CircularProgress size={18} /> : <LogoutIcon />
            }
            disabled={isLoggingOut}
            onClick={handleLogout}
            sx={{
              borderRadius: "999px",
              minHeight: 44,
              textTransform: "none",
              fontWeight: 700,
            }}
          >
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Button>
        </Box>
      </Drawer>
    </>
  );
};

export default UserNavBar;