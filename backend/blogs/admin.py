from django.contrib import admin

from .models import Blog


@admin.register(Blog)
class BlogAdmin(admin.ModelAdmin):
    """
    Admin configuration for managing blog posts.

    This setup makes blog records easier to browse, filter, and search
    from the Django Admin panel without changing the public API behavior.
    """

    list_display = (
        "title",
        "author",
        "category",
        "created_at",
        "updated_at",
    )

    list_filter = (
        "category",
        "created_at",
        "author",
    )

    search_fields = (
        "title",
        "content",
        "author__username",
    )

    # Prevents extra database queries when displaying the related author
    # for each blog post in the admin list view.
    list_select_related = (
        "author",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    date_hierarchy = "created_at"

    ordering = (
        "-created_at",
    )