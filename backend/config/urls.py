from django.contrib import admin
from django.urls import path, re_path
from django.views.generic import RedirectView

from site_pages import views as pages
from tutorials import views as tutorials

urlpatterns = [
    path("admin/", admin.site.urls),
    # Old Symfony URLs
    path("login", RedirectView.as_view(url="/admin/login/")),
    path("admin", RedirectView.as_view(url="/admin/")),
    path("api/tutorials", tutorials.tutorial_list, name="tutorial-list"),
    path("", pages.page, {"name": "home"}),
    path("contact", pages.page, {"name": "contact"}),
    path("tutorials", pages.page, {"name": "tutorials"}),
    re_path(r"^(?!api/|static/).*$", pages.not_found),
]
