import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import UploadIcon from "@mui/icons-material/CloudUpload";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import FormatAlignLeftIcon from "@mui/icons-material/FormatAlignLeft";
import FormatAlignCenterIcon from "@mui/icons-material/FormatAlignCenter";
import FormatAlignRightIcon from "@mui/icons-material/FormatAlignRight";
import LinkIcon from "@mui/icons-material/Link";
import axios from "axios";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import TiptapLink from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { useLocation, useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";

const PRIMARY_COLOR = "#8A2BE2";

const BLOG_API_URL = "http://127.0.0.1:8000/api/blogs/";

const BLOG_CATEGORIES = [
  "Arts",
  "Games",
  "Support",
  "Technology",
  "Health",
  "Business",
];

/**
 * Creates the authorization header for protected blog API requests.
 * Keeping this helper separate avoids repeating token logic.
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem("access_token");

  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Returns a readable API error message for the UI.
 * DRF often sends errors in detail/message fields, so we check those first.
 */
const getApiErrorMessage = (error, fallbackMessage) => {
  return (
    error?.response?.data?.detail ||
    error?.response?.data?.message ||
    fallbackMessage
  );
};

const editorExtensions = [
  StarterKit,
  Underline,
  Image,
  TiptapLink.configure({
    openOnClick: false,
  }),
  TextAlign.configure({
    types: ["heading", "paragraph"],
  }),
  Placeholder.configure({
    placeholder: "Start writing your blog...",
    showOnlyWhenEditable: true,
  }),
];

/**
 * Small reusable toolbar button for TipTap editor actions.
 * This keeps the toolbar JSX clean and consistent.
 */
const ToolbarButton = ({ title, onClick, active = false, children, disabled }) => {
  return (
    <Tooltip title={title}>
      <span>
        <IconButton
          type="button"
          onClick={onClick}
          disabled={disabled}
          sx={{
            border: "1px solid",
            borderColor: active ? PRIMARY_COLOR : "divider",
            color: active ? "#fff" : "text.primary",
            bgcolor: active ? PRIMARY_COLOR : "transparent",
            "&:hover": {
              bgcolor: PRIMARY_COLOR,
              color: "#fff",
              borderColor: PRIMARY_COLOR,
            },
          }}
        >
          {children}
        </IconButton>
      </span>
    </Tooltip>
  );
};

/**
 * WriteBlog
 * ----------------------------
 * Handles both blog creation and blog editing.
 * Edit mode is enabled when an id exists in the URL query string.
 */
const WriteBlog = () => {
  const { user, authReady } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const blogId = useMemo(() => {
    const queryParams = new URLSearchParams(location.search);
    return queryParams.get("id");
  }, [location.search]);

  const isEditMode = Boolean(blogId);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [loadingBlog, setLoadingBlog] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const editor = useEditor({
    extensions: editorExtensions,
    content: "",
  });

  /**
   * Creates and cleans up a local preview URL when the user selects a new image.
   * This prevents memory leaks from unused object URLs.
   */
  useEffect(() => {
    if (!imageFile) return;

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [imageFile]);

  /**
   * Load existing blog data when the component is opened in edit mode.
   * The request waits until auth and editor are ready.
   */
  useEffect(() => {
    if (!isEditMode || !authReady || !editor) return;

    const controller = new AbortController();

    const fetchBlogForEditing = async () => {
      try {
        setLoadingBlog(true);
        setErrorMessage("");

        const response = await axios.get(`${BLOG_API_URL}${blogId}/`, {
          headers: getAuthHeaders(),
          signal: controller.signal,
        });

        const blog = response.data;

        setTitle(blog.title || "");
        setCategory(blog.category || "");
        editor.commands.setContent(blog.content || "");

        if (blog.featured_image) {
          setImagePreview(blog.featured_image);
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") {
          return;
        }

        console.error("Error fetching blog:", error);
        setErrorMessage(
          getApiErrorMessage(
            error,
            "Failed to load blog for editing. Please try again."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingBlog(false);
        }
      }
    };

    fetchBlogForEditing();

    return () => {
      controller.abort();
    };
  }, [authReady, blogId, editor, isEditMode]);

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setImageFile(file);
  };

  const handleAddLink = () => {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL", previousUrl || "");

    if (url === null) return;

    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const validateForm = () => {
    if (!authReady || !user) {
      return "Login is required to publish a blog.";
    }

    if (!title.trim()) {
      return "Please enter a blog title.";
    }

    if (!category) {
      return "Please select a blog category.";
    }

    return "";
  };

  /**
   * Creates or updates a blog using FormData because the request may include an image.
   * Existing API endpoint, payload fields, and POST/PUT behavior are preserved.
   */
  const handlePublish = async () => {
    const validationMessage = validateForm();

    if (validationMessage) {
      setErrorMessage(validationMessage);
      return;
    }

    try {
      setPublishing(true);
      setErrorMessage("");

      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("category", category);
      formData.append("content", editor?.getHTML() || "");
      formData.append("author", user.id);

      if (imageFile) {
        formData.append("featured_image", imageFile);
      }

      const requestUrl = isEditMode ? `${BLOG_API_URL}${blogId}/` : BLOG_API_URL;
      const requestMethod = isEditMode ? "put" : "post";

      await axios[requestMethod](requestUrl, formData, {
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "multipart/form-data",
        },
      });

      navigate("/blogs");
    } catch (error) {
      console.error("Error publishing blog:", error);

      setErrorMessage(
        getApiErrorMessage(
          error,
          isEditMode
            ? "Failed to update blog. Please try again."
            : "Failed to publish blog. Please try again."
        )
      );
    } finally {
      setPublishing(false);
    }
  };

  if (!authReady || loadingBlog) {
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
          {loadingBlog ? "Loading blog..." : "Checking your session..."}
        </Typography>
      </Box>
    );
  }

  return (
    <Container
      maxWidth="md"
      sx={{
        py: { xs: 3, sm: 4, md: 5 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2.5, sm: 4 },
          borderRadius: 4,
          boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                color: PRIMARY_COLOR,
                fontSize: { xs: "1.8rem", sm: "2.3rem" },
              }}
            >
              {isEditMode ? "Edit Blog" : "Write a Blog"}
            </Typography>

            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Add a clear title, choose a category, upload a featured image, and
              write your content.
            </Typography>
          </Box>

          {errorMessage && (
            <Alert
              severity="error"
              sx={{ borderRadius: 2 }}
              onClose={() => setErrorMessage("")}
            >
              {errorMessage}
            </Alert>
          )}

          <Box>
            <Typography variant="subtitle1" fontWeight={700} mb={1}>
              Title
            </Typography>

            <TextField
              fullWidth
              placeholder="Enter blog title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={publishing}
              inputProps={{ maxLength: 150 }}
              helperText={`${title.length}/150 characters`}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                  fontSize: "1.05rem",
                  "&:hover fieldset": {
                    borderColor: PRIMARY_COLOR,
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: PRIMARY_COLOR,
                  },
                },
              }}
            />
          </Box>

          <FormControl disabled={publishing}>
            <FormLabel
              sx={{
                mb: 1,
                color: "text.primary",
                fontWeight: 700,
                "&.Mui-focused": {
                  color: "text.primary",
                },
              }}
            >
              Category
            </FormLabel>

            <RadioGroup
              row
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              sx={{ gap: 1, flexWrap: "wrap" }}
            >
              {BLOG_CATEGORIES.map((item) => (
                <FormControlLabel
                  key={item}
                  value={item}
                  control={
                    <Radio
                      sx={{
                        color: PRIMARY_COLOR,
                        "&.Mui-checked": {
                          color: PRIMARY_COLOR,
                        },
                      }}
                    />
                  }
                  label={item}
                />
              ))}
            </RadioGroup>
          </FormControl>

          <Box>
            <Typography variant="subtitle1" fontWeight={700} mb={1}>
              Featured Image
            </Typography>

            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                borderStyle: "dashed",
                borderColor: PRIMARY_COLOR,
                textAlign: "center",
                bgcolor: "rgba(138, 43, 226, 0.03)",
              }}
            >
              {imagePreview ? (
                <Stack spacing={1.5} alignItems="center">
                  <Box
                    component="img"
                    src={imagePreview}
                    alt="Featured preview"
                    sx={{
                      width: "100%",
                      maxHeight: 320,
                      objectFit: "cover",
                      borderRadius: 2,
                    }}
                  />

                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    disabled={publishing}
                    sx={{
                      borderColor: PRIMARY_COLOR,
                      color: PRIMARY_COLOR,
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: "999px",
                      "&:hover": {
                        borderColor: PRIMARY_COLOR,
                        bgcolor: PRIMARY_COLOR,
                        color: "#fff",
                      },
                    }}
                  >
                    Change Image
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleImageUpload}
                    />
                  </Button>
                </Stack>
              ) : (
                <Stack spacing={1.5} alignItems="center">
                  <UploadIcon sx={{ fontSize: 46, color: PRIMARY_COLOR }} />

                  <Typography variant="body2" color="text.secondary">
                    Upload a featured image for your blog.
                  </Typography>

                  <Button
                    component="label"
                    variant="contained"
                    disabled={publishing}
                    sx={{
                      bgcolor: PRIMARY_COLOR,
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: "999px",
                      "&:hover": {
                        bgcolor: PRIMARY_COLOR,
                        opacity: 0.9,
                      },
                    }}
                  >
                    Choose Image
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleImageUpload}
                    />
                  </Button>
                </Stack>
              )}
            </Paper>
          </Box>

          <Divider />

          <Box>
            <Typography variant="subtitle1" fontWeight={700} mb={1.5}>
              Blog Content
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              flexWrap="wrap"
              sx={{ mb: 2 }}
            >
              <ToolbarButton
                title="Bold"
                disabled={!editor || publishing}
                active={Boolean(editor?.isActive("bold"))}
                onClick={() => editor?.chain().focus().toggleBold().run()}
              >
                <FormatBoldIcon />
              </ToolbarButton>

              <ToolbarButton
                title="Italic"
                disabled={!editor || publishing}
                active={Boolean(editor?.isActive("italic"))}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
              >
                <FormatItalicIcon />
              </ToolbarButton>

              <ToolbarButton
                title="Underline"
                disabled={!editor || publishing}
                active={Boolean(editor?.isActive("underline"))}
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
              >
                <FormatUnderlinedIcon />
              </ToolbarButton>

              <ToolbarButton
                title="Align Left"
                disabled={!editor || publishing}
                active={Boolean(editor?.isActive({ textAlign: "left" }))}
                onClick={() => editor?.chain().focus().setTextAlign("left").run()}
              >
                <FormatAlignLeftIcon />
              </ToolbarButton>

              <ToolbarButton
                title="Align Center"
                disabled={!editor || publishing}
                active={Boolean(editor?.isActive({ textAlign: "center" }))}
                onClick={() =>
                  editor?.chain().focus().setTextAlign("center").run()
                }
              >
                <FormatAlignCenterIcon />
              </ToolbarButton>

              <ToolbarButton
                title="Align Right"
                disabled={!editor || publishing}
                active={Boolean(editor?.isActive({ textAlign: "right" }))}
                onClick={() =>
                  editor?.chain().focus().setTextAlign("right").run()
                }
              >
                <FormatAlignRightIcon />
              </ToolbarButton>

              <ToolbarButton
                title="Add or edit link"
                disabled={!editor || publishing}
                active={Boolean(editor?.isActive("link"))}
                onClick={handleAddLink}
              >
                <LinkIcon />
              </ToolbarButton>
            </Stack>

            <Paper
              variant="outlined"
              sx={{
                minHeight: 320,
                p: { xs: 1.5, sm: 2 },
                borderRadius: 3,
                borderColor: PRIMARY_COLOR,
                "& .ProseMirror": {
                  outline: "none",
                  minHeight: 260,
                  lineHeight: 1.8,
                  wordBreak: "break-word",
                },
                "& .ProseMirror p.is-editor-empty:first-of-type::before": {
                  color: "text.disabled",
                  content: "attr(data-placeholder)",
                  float: "left",
                  height: 0,
                  pointerEvents: "none",
                },
                "& .ProseMirror img": {
                  maxWidth: "100%",
                  height: "auto",
                  borderRadius: 2,
                },
                "& .ProseMirror a": {
                  color: PRIMARY_COLOR,
                  textDecoration: "underline",
                },
              }}
            >
              <EditorContent editor={editor} />
            </Paper>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="flex-end"
            spacing={1.5}
          >
            <Button
              variant="outlined"
              onClick={() => navigate("/blogs")}
              disabled={publishing}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "999px",
                borderColor: "divider",
                color: "text.primary",
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handlePublish}
              disabled={publishing}
              startIcon={
                publishing ? (
                  <CircularProgress size={18} color="inherit" />
                ) : null
              }
              sx={{
                px: 4,
                bgcolor: PRIMARY_COLOR,
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "999px",
                "&:hover": {
                  bgcolor: PRIMARY_COLOR,
                  opacity: 0.9,
                },
              }}
            >
              {publishing
                ? isEditMode
                  ? "Updating..."
                  : "Publishing..."
                : isEditMode
                ? "Update Blog"
                : "Publish"}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
};

export default WriteBlog;