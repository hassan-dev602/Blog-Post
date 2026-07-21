from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BlogViewSet


app_name = "blogs"

router = DefaultRouter()
router.register("blogs", BlogViewSet, basename="blog")

urlpatterns = [
    # DRF router automatically creates:
    # - /blogs/ for list and create
    # - /blogs/{id}/ for retrieve, update, partial update, and delete
    # - /blogs/my/ for the custom my_blogs action in BlogViewSet
    path("", include(router.urls)),
]