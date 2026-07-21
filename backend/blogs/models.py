from django.conf import settings
from django.db import models


class Blog(models.Model):
    """
    Represents a blog post created by a user.

    Each blog belongs to one author and includes basic publishing fields such
    as title, category, content, an optional featured image, and timestamps.
    """

    CATEGORY_CHOICES = (
        ("Arts", "Arts"),
        ("Games", "Games"),
        ("Support", "Support"),
        ("Technology", "Technology"),
        ("Health", "Health"),
        ("Business", "Business"),
    )

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="blogs",
        verbose_name="Author",
        help_text="User who created this blog post.",
    )

    title = models.CharField(
        max_length=200,
        verbose_name="Title",
    )

    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        verbose_name="Category",
        help_text="Category used to organize blog posts.",
    )

    content = models.TextField(
        verbose_name="Content",
    )

    featured_image = models.ImageField(
        upload_to="blogs/images/",
        null=True,
        blank=True,
        verbose_name="Featured Image",
        help_text="Optional image displayed with the blog post.",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name="Created At",
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name="Updated At",
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Blog"
        verbose_name_plural = "Blogs"

    def __str__(self) -> str:
        """
        Return a readable label for admin panels, logs, and debugging.

        get_username() is safer than directly using .username because the
        project may use a custom user model.
        """
        return f"{self.title} by {self.author.get_username()}"