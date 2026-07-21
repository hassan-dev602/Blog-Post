import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Container,
  InputAdornment,
  Pagination,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import Filter from "./Filter";

const PRIMARY_COLOR = "#8A2BE2";
const BLOG_API_URL = "http://127.0.0.1:8000/api/blogs/";
const DEFAULT_AVATAR = "https://i.pravatar.cc/150";

const BlogList = () => {
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /**
   * Build API query parameters in one place.
   * This keeps the Axios request clean and avoids manual URL string building.
   */
  const queryParams = useMemo(() => {
    const params = {
      page: currentPage,
    };

    if (category !== "All") {
      params.category = category;
    }

    if (search.trim()) {
      params.search = search.trim();
    }

    return params;
  }, [currentPage, category, search]);

  /**
   * Fetch blogs whenever page, category, or search changes.
   * AbortController prevents setting state after the component unmounts.
   */
  const fetchBlogs = useCallback(async (signal) => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await axios.get(BLOG_API_URL, {
        params: queryParams,
        signal,
      });

      setBlogs(response.data.results || []);
      setTotalPages(response.data.total_pages || 1);
    } catch (error) {
      if (axios.isCancel(error) || error.name === "CanceledError") {
        return;
      }

      console.error("Error fetching blogs:", error);
      setErrorMessage("Failed to load blogs. Please try again later.");
      setBlogs([]);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [queryParams]);

  useEffect(() => {
    const controller = new AbortController();

    fetchBlogs(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchBlogs]);

  const handlePageChange = (event, page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFilterChange = (selectedCategory) => {
    setCategory(selectedCategory);
    setCurrentPage(1);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setCurrentPage(1);
  };

  return (
    <Container
      maxWidth="lg"
      sx={{
        py: { xs: 3, sm: 4, md: 5 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Paper
        elevation={2}
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 4,
          borderRadius: 4,
          bgcolor: "#fff",
        }}
      >
        <Stack spacing={2.5}>
          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                color: PRIMARY_COLOR,
                fontSize: { xs: "1.8rem", sm: "2.3rem" },
              }}
            >
              Explore Blogs
            </Typography>

            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Search articles or filter by category to find relevant posts.
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", md: "center" }}
          >
            <TextField
              fullWidth
              size="small"
              variant="outlined"
              placeholder="Search blogs..."
              value={search}
              onChange={handleSearchChange}
              autoComplete="off"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{
                maxWidth: { xs: "100%", md: 520 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                  bgcolor: "#fff",
                  "&:hover fieldset": {
                    borderColor: PRIMARY_COLOR,
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: PRIMARY_COLOR,
                  },
                },
              }}
            />

            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1.5,
                width: "100%",
              }}
            >
              <Filter onChange={handleFilterChange} />
            </Box>
          </Stack>
        </Stack>
      </Paper>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {errorMessage}
        </Alert>
      )}

      {loading ? (
        <Box
          sx={{
            minHeight: "35vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            textAlign: "center",
          }}
        >
          <CircularProgress size={36} />

          <Typography variant="body2" color="text.secondary">
            Loading blogs...
          </Typography>
        </Box>
      ) : (
        <>
          {!blogs.length && !errorMessage && (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              No blogs found.
            </Alert>
          )}

          <Stack spacing={3}>
            {blogs.map((blog) => {
              const avatar = blog.author_avatar || DEFAULT_AVATAR;
              const username = blog.author_username || "Unknown";

              return (
                <Card
                  key={blog.id}
                  elevation={2}
                  sx={{
                    borderRadius: 4,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    transition: "transform 0.25s ease, box-shadow 0.25s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: 6,
                    },
                  }}
                >
                  {blog.featured_image && (
                    <CardMedia
                      component="img"
                      image={blog.featured_image}
                      alt={blog.title || "Blog featured image"}
                      sx={{
                        width: { xs: "100%", sm: 260, md: 300 },
                        height: { xs: 220, sm: "auto" },
                        minHeight: { sm: 220 },
                        objectFit: "cover",
                      }}
                    />
                  )}

                  <CardContent
                    sx={{
                      flex: 1,
                      p: { xs: 2, sm: 2.5, md: 3 },
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1.5}
                      sx={{ mb: 1.5 }}
                    >
                      <Avatar
                        src={avatar}
                        alt={username}
                        sx={{ width: 42, height: 42 }}
                      />

                      <Typography variant="subtitle2" fontWeight={700}>
                        @{username}
                      </Typography>
                    </Stack>

                    <Typography
                      variant="h6"
                      component="h2"
                      fontWeight={800}
                      sx={{
                        mb: 1,
                        lineHeight: 1.3,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {blog.title}
                    </Typography>

                    <Box
                      sx={{
                        color: "text.secondary",
                        typography: "body2",
                        lineHeight: 1.7,
                        mb: 2,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        wordBreak: "break-word",
                        "& p": {
                          m: 0,
                        },
                        "& img": {
                          display: "none",
                        },
                      }}
                      // Only render trusted/sanitized HTML from the backend.
                      dangerouslySetInnerHTML={{ __html: blog.content || "" }}
                    />

                    <Box
                      sx={{
                        mt: "auto",
                        display: "flex",
                        justifyContent: { xs: "stretch", sm: "flex-end" },
                      }}
                    >
                      <Button
                        fullWidth={false}
                        variant="contained"
                        size="small"
                        onClick={() => navigate(`/blogs/${blog.id}`)}
                        sx={{
                          borderRadius: "999px",
                          px: 2.5,
                          textTransform: "none",
                          fontWeight: 700,
                          bgcolor: PRIMARY_COLOR,
                          alignSelf: { xs: "stretch", sm: "auto" },
                          "&:hover": {
                            bgcolor: PRIMARY_COLOR,
                            opacity: 0.9,
                          },
                        }}
                      >
                        Read More
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Stack>

          {totalPages > 1 && (
            <Stack alignItems="center" sx={{ mt: 4 }}>
              <Pagination
                page={currentPage}
                count={totalPages}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
                siblingCount={1}
                boundaryCount={1}
                sx={{
                  "& .MuiPaginationItem-root": {
                    borderRadius: 2,
                  },
                  "& .Mui-selected": {
                    bgcolor: `${PRIMARY_COLOR} !important`,
                    color: "#fff",
                  },
                }}
              />
            </Stack>
          )}
        </>
      )}
    </Container>
  );
};

export default BlogList;