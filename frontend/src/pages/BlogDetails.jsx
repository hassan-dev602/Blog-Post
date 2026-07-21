import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useParams } from "react-router-dom";
import axios from "axios";

const BLOG_API_BASE_URL = "http://127.0.0.1:8000/api/blogs";
const DEFAULT_AUTHOR_AVATAR = "https://i.pravatar.cc/150";

/**
 * Formats the blog date safely.
 * If the backend sends an invalid or missing date, an empty string is returned.
 */
const formatBlogDate = (dateValue) => {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * BlogDetails
 * ----------------------------
 * Displays the full details of a single blog post.
 * The blog ID is read from the URL and used to fetch the matching blog
 * from the backend API.
 */
const BlogDetails = () => {
  const { id } = useParams();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchBlogDetails = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const response = await axios.get(`${BLOG_API_BASE_URL}/${id}/`, {
          signal: controller.signal,
        });

        setBlog(response.data);
      } catch (error) {
        // Ignore cancelled requests when the component unmounts or the ID changes.
        if (axios.isCancel(error) || error.name === "CanceledError") {
          return;
        }

        console.error("Error fetching blog:", error);
        setErrorMessage("Failed to load blog. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogDetails();

    return () => {
      controller.abort();
    };
  }, [id]);

  const {
    title = "Untitled Blog",
    content = "",
    featured_image: featuredImage,
    author_username: authorUsername = "Unknown",
    author_avatar: authorAvatar,
    created_at: createdAt,
  } = blog || {};

  const formattedDate = useMemo(() => formatBlogDate(createdAt), [createdAt]);
  const displayAvatar = authorAvatar || DEFAULT_AUTHOR_AVATAR;

  if (loading) {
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
        <CircularProgress size={36} />

        <Typography variant="body2" color="text.secondary">
          Loading blog details...
        </Typography>
      </Box>
    );
  }

  if (errorMessage) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 6 } }}>
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {errorMessage}
        </Alert>
      </Container>
    );
  }

  if (!blog) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 6 } }}>
        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          Blog not found.
        </Alert>
      </Container>
    );
  }

  return (
    <Container
      maxWidth="md"
      sx={{
        py: { xs: 3, sm: 5, md: 7 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Paper
        elevation={3}
        sx={{
          overflow: "hidden",
          borderRadius: 4,
          bgcolor: "#fff",
        }}
      >
        {featuredImage && (
          <Box
            component="img"
            src={featuredImage}
            alt={title}
            sx={{
              width: "100%",
              height: { xs: 220, sm: 320, md: 420 },
              objectFit: "cover",
              display: "block",
            }}
          />
        )}

        <Box sx={{ p: { xs: 2.5, sm: 4, md: 5 } }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "center", sm: "center" }}
            justifyContent="center"
            spacing={2}
            sx={{ mb: 3, textAlign: { xs: "center", sm: "left" } }}
          >
            <Avatar
              src={displayAvatar}
              alt={authorUsername}
              sx={{
                width: { xs: 56, sm: 64 },
                height: { xs: 56, sm: 64 },
              }}
            />

            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                @{authorUsername}
              </Typography>

              {formattedDate && (
                <Typography variant="caption" color="text.secondary">
                  {formattedDate}
                </Typography>
              )}
            </Box>
          </Stack>

          <Typography
            component="h1"
            variant="h4"
            fontWeight={800}
            textAlign="center"
            sx={{
              mb: 3,
              fontSize: { xs: "1.8rem", sm: "2.2rem", md: "2.6rem" },
              lineHeight: 1.2,
            }}
          >
            {title}
          </Typography>

          <Divider sx={{ mb: 4 }} />

          <Box
            component="article"
            sx={{
              color: "text.primary",
              typography: "body1",
              lineHeight: 1.8,
              wordBreak: "break-word",
              overflowWrap: "anywhere",
              "& p": {
                mb: 2.5,
              },
              "& img": {
                maxWidth: "100%",
                height: "auto",
                borderRadius: 2,
              },
              "& a": {
                color: "primary.main",
                fontWeight: 600,
                textDecoration: "none",
                "&:hover": {
                  textDecoration: "underline",
                },
              },
              "& h1, & h2, & h3": {
                mt: 3,
                mb: 1.5,
                lineHeight: 1.3,
              },
              "& ul, & ol": {
                pl: 3,
                mb: 2,
              },
            }}
            // Use this only when the backend returns trusted/sanitized HTML content.
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </Box>
      </Paper>
    </Container>
  );
};

export default BlogDetails;