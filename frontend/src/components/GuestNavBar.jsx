import React, { useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";

/**
 * Centralized brand color.
 * This makes future design/theme changes easier and keeps the navbar consistent.
 */
const PRIMARY_COLOR = "#8A2BE2";

/**
 * Authentication routes used in both desktop and mobile views.
 * Keeping them in one array avoids duplicate button code.
 */
const AUTH_LINKS = [
  { label: "Login", path: "/login" },
  { label: "Signup", path: "/signup" },
];

/**
 * Shared styles for Login and Signup buttons.
 * These styles are reused in both desktop buttons and mobile drawer buttons.
 */
const authButtonSx = {
  borderColor: PRIMARY_COLOR,
  color: PRIMARY_COLOR,
  borderRadius: "25px",
  textTransform: "none",
  fontWeight: 700,
  px: 3,
  "&:hover": {
    borderColor: PRIMARY_COLOR,
    backgroundColor: PRIMARY_COLOR,
    color: "#fff",
  },
};

const GuestNavBar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = () => {
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  return (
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
          {/* Mobile menu button. Hidden on tablet and desktop screens. */}
          <Box sx={{ display: { xs: "flex", sm: "none" } }}>
            <IconButton
              edge="start"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              sx={{ color: PRIMARY_COLOR }}
            >
              <MenuIcon />
            </IconButton>
          </Box>

          {/* Brand logo link. */}
          <Typography
            component={Link}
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

          {/* Desktop authentication buttons. Hidden on mobile screens. */}
          <Stack
            direction="row"
            spacing={2}
            sx={{ display: { xs: "none", sm: "flex" } }}
          >
            {AUTH_LINKS.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                variant="outlined"
                sx={{
                  ...authButtonSx,
                  minWidth: 105,
                  height: 46,
                }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>

          {/* Empty box keeps the logo visually centered on mobile. */}
          <Box sx={{ display: { xs: "block", sm: "none" }, width: 40 }} />
        </Toolbar>
      </Container>

      {/* Mobile navigation drawer. */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={closeDrawer}
        ModalProps={{
          keepMounted: true, // Improves drawer performance on mobile devices.
        }}
        PaperProps={{
          sx: {
            width: { xs: "80vw", sm: 320 },
            maxWidth: 320,
          },
        }}
      >
        <Box
          role="presentation"
          sx={{
            height: "100%",
            p: 2,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Typography
              component={Link}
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
          </Box>

          <Divider sx={{ mb: 2 }} />

          <List disablePadding>
            {AUTH_LINKS.map((item) => (
              <ListItem key={item.path} disablePadding sx={{ mb: 1.5 }}>
                <Button
                  component={Link}
                  to={item.path}
                  fullWidth
                  variant="outlined"
                  onClick={closeDrawer}
                  sx={{
                    ...authButtonSx,
                    height: 46,
                  }}
                >
                  {item.label}
                </Button>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
};

export default GuestNavBar;