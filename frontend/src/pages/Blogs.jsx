import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  IconButton,
  Pagination,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const BLOGS_PER_PAGE = 4;
const PRIMARY_COLOR = "#8A2BE2";
const API_BASE_URL = "http://127.0.0.1:8000/api";

/**
 * Blogs Component
 * Displays the logged-in user's blogs with pagination, edit, and delete actions.
 */
const Blogs = () => {
  const { authReady } = useContext(AuthContext);
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [deletingBlogId, setDeletingBlogId] = useState(null);

  /**
   * Creates the authorization header for protected API requests.
   * Keeping this in one place avoids repeating token logic in every request.
   */
  const getAuthHeaders = () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      return null;
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  /**
   * Formats the blog creation date safely.
   */
  const formatBlogDate = (dateValue) => {
    if (!dateValue) return "Date not available";

    return new Date(dateValue).toLocaleString();
  };

  /**
   * Fetches the logged-in user's blogs from the backend.
   * The API endpoint and query parameters are kept the same.
   */
  const fetchBlogs = useCallback(
    async (pageNumber = 1) => {
      if (!authReady) return;

      const headers = getAuthHeaders();

      if (!headers) {
        setErrorMessage("Authentication token is missing. Please log in again.");
        return;
      }

      setLoading(true);
      setErrorMessage("");

      try {
        const response = await axios.get(
          `${API_BASE_URL}/blogs/my/?page=${pageNumber}&page_size=${BLOGS_PER_PAGE}`,
          { headers }
        );

        const results = response.data.results || [];
        const count = response.data.count || 0;

        setBlogs(results);
        setTotalPages(Math.max(1, Math.ceil(count / BLOGS_PER_PAGE)));
      } catch (error) {
        console.error("Error fetching blogs:", error);
        setErrorMessage("Failed to load blogs. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [authReady]
  );

  useEffect(() => {
    fetchBlogs(page);
  }, [fetchBlogs, page]);

  /**
   * Opens the blog editor with the selected blog ID.
   */
  const handleEdit = (id) => {
    navigate(`/write?id=${id}`);
  };

  /**
   * Deletes a blog after user confirmation.
   * If the last item on the current page is deleted, the component moves back one page.
   */
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this blog?"
    );

    if (!confirmDelete) return;

    const headers = getAuthHeaders();

    if (!headers) {
      setErrorMessage("Authentication token is missing. Please log in again.");
      return;
    }

    setDeletingBlogId(id);
    setErrorMessage("");

    try {
      await axios.delete(`${API_BASE_URL}/blogs/${id}/`, { headers });

      const shouldMoveToPreviousPage = blogs.length === 1 && page > 1;

      if (shouldMoveToPreviousPage) {
        setPage((previousPage) => previousPage - 1);
      } else {
        fetchBlogs(page);
      }
    } catch (error) {
      console.error("Error deleting blog:", error);
      setErrorMessage("Failed to delete blog. Please try again.");
    } finally {
      setDeletingBlogId(null);
    }
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 4 } }}>
      <Stack spacing={3}>
        {/* Page Header */}
        <Box>
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              fontSize: { xs: "1.6rem", sm: "2rem", md: "2.2rem" },
            }}
          >
            My Blogs
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Manage, edit, and delete your published blog posts.
          </Typography>
        </Box>

        {/* Error Message */}
        {errorMessage && (
          <Alert severity="error" onClose={() => setErrorMessage("")}>
            {errorMessage}
          </Alert>
        )}

        {/* Loading State */}
        {loading && (
          <Box
            sx={{
              minHeight: 220,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Stack alignItems="center" spacing={2}>
              <CircularProgress />
              <Typography variant="body2" color="text.secondary">
                Loading your blogs...
              </Typography>
            </Stack>
          </Box>
        )}

        {/* Empty State */}
        {!loading && blogs.length === 0 && (
          <Card
            variant="outlined"
            sx={{
              borderRadius: 3,
              p: { xs: 2, sm: 3 },
              textAlign: "center",
              bgcolor: "background.paper",
            }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                You haven't published any blogs yet.
              </Typography>

              <Typography variant="body2" color="text.secondary" mb={3}>
                Start writing your first blog and it will appear here.
              </Typography>

              <Button
                variant="contained"
                onClick={() => navigate("/write")}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  bgcolor: PRIMARY_COLOR,
                  "&:hover": {
                    bgcolor: PRIMARY_COLOR,
                    opacity: 0.9,
                  },
                }}
              >
                Write New Blog
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Blogs Grid */}
        {!loading && blogs.length > 0 && (
          <>
            <Grid container spacing={3}>
              {blogs.map((blog) => (
                <Grid item xs={12} sm={6} key={blog.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: "100%",
                      borderRadius: 3,
                      display: "flex",
                      flexDirection: "column",
                      transition: "transform 0.25s ease, box-shadow 0.25s ease",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: 4,
                      },
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1 }}>
                      {/* Author Info */}
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        mb={2}
                      >
                        <Avatar
                          src={blog.author_avatar || "https://i.pravatar.cc/150"}
                          alt={blog.author_username || "Author"}
                          sx={{ width: 46, height: 46 }}
                        />

                        <Box minWidth={0}>
                          <Typography
                            variant="subtitle2"
                            fontWeight={700}
                            noWrap
                          >
                            @{blog.author_username || "You"}
                          </Typography>

                          <Typography variant="caption" color="text.secondary">
                            {formatBlogDate(blog.created_at)}
                          </Typography>
                        </Box>
                      </Stack>

                      {/* Blog Title */}
                      <Typography
                        variant="h6"
                        fontWeight={700}
                        sx={{
                          lineHeight: 1.35,
                          wordBreak: "break-word",
                        }}
                      >
                        {blog.title}
                      </Typography>
                    </CardContent>

                    {/* Action Buttons */}
                    <CardActions
                      sx={{
                        justifyContent: "flex-end",
                        px: 2,
                        pb: 2,
                        pt: 0,
                      }}
                    >
                      <Tooltip title="Edit blog">
                        <IconButton
                          color="primary"
                          onClick={() => handleEdit(blog.id)}
                          aria-label={`Edit ${blog.title}`}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete blog">
                        <span>
                          <IconButton
                            color="error"
                            disabled={deletingBlogId === blog.id}
                            onClick={() => handleDelete(blog.id)}
                            aria-label={`Delete ${blog.title}`}
                          >
                            {deletingBlogId === blog.id ? (
                              <CircularProgress size={20} color="inherit" />
                            ) : (
                              <DeleteIcon />
                            )}
                          </IconButton>
                        </span>
                      </Tooltip>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                  sx={{
                    "& .MuiPaginationItem-root": {
                      borderRadius: 2,
                      minWidth: { xs: 34, sm: 40 },
                      height: { xs: 34, sm: 40 },
                      fontWeight: 500,
                    },
                    "& .MuiPaginationItem-root:hover": {
                      backgroundColor: PRIMARY_COLOR,
                      color: "#fff",
                    },
                    "& .Mui-selected": {
                      backgroundColor: PRIMARY_COLOR,
                      color: "#fff",
                      fontWeight: 700,
                      boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
                    },
                  }}
                />
              </Box>
            )}
          </>
        )}
      </Stack>
    </Container>
  );
};

export default Blogs;