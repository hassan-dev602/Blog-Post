import React, { useEffect, useState } from "react";
import { Button, Stack } from "@mui/material";

const PRIMARY_COLOR = "#8A2BE2";

const DEFAULT_CATEGORIES = [
  "All",
  "Arts",
  "Games",
  "Support",
  "Technology",
  "Health",
  "Business",
];

/**
 * Returns category button styles based on active state.
 * Keeping this separate makes the JSX cleaner and easier to read.
 */
const getCategoryButtonSx = (isActive) => ({
  px: { xs: 2, sm: 2.5 },
  py: 0.8,
  fontWeight: 600,
  fontSize: "0.9rem",
  textTransform: "none",
  borderRadius: "20px",
  borderColor: PRIMARY_COLOR,
  color: isActive ? "#fff" : PRIMARY_COLOR,
  bgcolor: isActive ? PRIMARY_COLOR : "transparent",
  transition: "all 0.2s ease-in-out",
  "&:hover": {
    bgcolor: PRIMARY_COLOR,
    color: "#fff",
    borderColor: PRIMARY_COLOR,
  },
});

/**
 * Filter
 * ----------------------------
 * Displays category buttons for filtering blog posts.
 *
 * Props:
 * - onChange: sends the selected category to the parent component
 * - categories: optional custom category list
 * - selectedCategory: optional external selected value
 */
const Filter = ({
  onChange = () => {},
  categories = DEFAULT_CATEGORIES,
  selectedCategory = "All",
}) => {
  const [activeCategory, setActiveCategory] = useState(selectedCategory);

  /**
   * Keeps the local active category synced if the parent updates selectedCategory.
   * This makes the component reusable as both controlled and semi-controlled.
   */
  useEffect(() => {
    setActiveCategory(selectedCategory);
  }, [selectedCategory]);

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    onChange(category);
  };

  return (
    <Stack
      direction="row"
      spacing={1.2}
      useFlexGap
      flexWrap="wrap"
      justifyContent={{ xs: "center", md: "flex-start" }}
      sx={{ mb: 3 }}
      role="group"
      aria-label="Blog category filter"
    >
      {categories.map((category) => {
        const isActive = activeCategory === category;

        return (
          <Button
            key={category}
            type="button"
            onClick={() => handleCategoryClick(category)}
            variant={isActive ? "contained" : "outlined"}
            aria-pressed={isActive}
            sx={getCategoryButtonSx(isActive)}
          >
            {category}
          </Button>
        );
      })}
    </Stack>
  );
};

export default Filter;