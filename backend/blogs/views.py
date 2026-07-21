from django.db.models import Q

from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Blog
from .pagination import BlogPagination
from .serializers import BlogSerializer


class IsAuthorOrReadOnly(permissions.BasePermission):
    """
    Allow read-only access to everyone, but restrict write actions to the author.

    This prevents authenticated users from editing or deleting blog posts
    that belong to another user.
    """

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True

        return obj.author == request.user


class BlogViewSet(viewsets.ModelViewSet):
    """
    ViewSet for blog CRUD operations.

    Supported features:
    - Public read access for blog list and detail pages.
    - Authenticated blog creation.
    - Author-only update and delete access.
    - Filtering by category using ?category=Technology.
    - Searching by title or content using ?search=keyword.
    - Paginated responses using BlogPagination.
    - User-specific blog listing through /blogs/my/.
    """

    serializer_class = BlogSerializer
    pagination_class = BlogPagination
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
        IsAuthorOrReadOnly,
    ]

    def get_queryset(self):
        """
        Return blogs ordered by latest creation date.

        Query parameters:
        - category: filters blogs by category, except when category=All.
        - search: searches blog title and content case-insensitively.

        select_related("author") avoids extra database queries because
        BlogSerializer reads author username and avatar information.
        """
        queryset = Blog.objects.select_related("author").order_by("-created_at")

        category = self.request.query_params.get("category", "").strip()
        if category and category != "All":
            queryset = queryset.filter(category=category)

        search_query = self.request.query_params.get("search", "").strip()
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query)
                | Q(content__icontains=search_query)
            )

        return queryset

    def perform_create(self, serializer):
        """
        Assign the currently authenticated user as the blog author.

        The frontend should not send the author manually because ownership
        must always come from the authenticated request user.
        """
        serializer.save(author=self.request.user)

    @action(
        detail=False,
        methods=["get"],
        permission_classes=[permissions.IsAuthenticated],
        url_path="my",
    )
    def my_blogs(self, request):
        """
        Return blogs created by the currently logged-in user.

        URL:
            /blogs/my/

        This endpoint uses the same pagination class as the main blog list.
        """
        queryset = (
            Blog.objects.select_related("author")
            .filter(author=request.user)
            .order_by("-created_at")
        )

        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)