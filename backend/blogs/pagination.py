from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class BlogPagination(PageNumberPagination):
    """
    Pagination class for Blog API endpoints.

    The frontend can use:
    - ?page=2 to request a specific page.
    - ?page_size=10 to request a custom number of blogs per page.

    The maximum page size is limited to protect the API from very large
    requests that could slow down the database or server response.
    """

    page_size = 4
    page_size_query_param = "page_size"
    max_page_size = 20

    def get_paginated_response(self, data):
        """
        Return a frontend-friendly paginated response.

        The response keeps pagination links, page metadata, total item count,
        and the serialized blog results in one consistent structure.
        """
        return Response(
            {
                "links": {
                    "next": self.get_next_link(),
                    "previous": self.get_previous_link(),
                },
                "current_page": self.page.number,
                "total_pages": self.page.paginator.num_pages,
                "total_items": self.page.paginator.count,
                "results": data,
            }
        )