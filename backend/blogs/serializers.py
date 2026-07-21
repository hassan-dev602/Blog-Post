from rest_framework import serializers

from .models import Blog


class BlogSerializer(serializers.ModelSerializer):
    """
    Serializer for the Blog model.

    This serializer returns blog details along with lightweight author
    information needed by the frontend, such as the author's username
    and avatar URL.
    """

    author_username = serializers.SerializerMethodField()
    author_avatar = serializers.SerializerMethodField()

    class Meta:
        model = Blog
        fields = [
            "id",
            "title",
            "category",
            "content",
            "featured_image",
            "created_at",
            "updated_at",
            "author_username",
            "author_avatar",
        ]
        read_only_fields = [
            "created_at",
            "updated_at",
            "author_username",
            "author_avatar",
        ]

    def get_author_username(self, obj):
        """
        Return the author's display username.

        get_username() is safer than directly using author.username because
        the project may use a custom user model.
        """
        return obj.author.get_username()

    def get_author_avatar(self, obj):
        """
        Return the author's avatar URL if a profile image exists.

        When request context is available, an absolute URL is returned so
        the React frontend can display the image directly.
        """
        profile_image = getattr(obj.author, "profile_image", None)

        if not profile_image:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(profile_image.url)

        return profile_image.url

    def validate_title(self, value):
        """
        Ensure the blog title is not only whitespace.
        """
        title = value.strip()

        if not title:
            raise serializers.ValidationError("Blog title cannot be empty.")

        return title

    def validate_content(self, value):
        """
        Ensure the blog content is not only whitespace.
        """
        content = value.strip()

        if not content:
            raise serializers.ValidationError("Blog content cannot be empty.")

        return content