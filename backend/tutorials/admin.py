from django.contrib import admin

from .models import TAGS, Tutorial


@admin.register(Tutorial)
class TutorialAdmin(admin.ModelAdmin):
    """Admin screen for adding, editing and searching tutorials."""
    list_display = ("id", "title", *TAGS)
    list_display_links = ("id", "title")
    search_fields = ("title", "short", "tutorial")
    prepopulated_fields = {"slug": ("title",)}
