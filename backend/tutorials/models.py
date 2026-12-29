from django.db import models

TAGS = ("javascript", "php", "mysql", "linux", "python")


def tag_field():
    """Build the column used for each tag."""
    # Stored as small integers (0-3) in the old data; above 0 means "has this tag".
    return models.PositiveSmallIntegerField(default=0, null=True, blank=True)


class Tutorial(models.Model):
    """Column names match the old Symfony table, so its data loads unchanged."""

    title = models.CharField(max_length=50)
    slug = models.SlugField(max_length=50)
    short = models.CharField(max_length=50)
    tutorial = models.TextField()
    javascript = tag_field()
    php = tag_field()
    mysql = tag_field()
    linux = tag_field()
    python = tag_field()

    class Meta:
        """Reuse the old table name and list oldest first."""
        db_table = "tutorial"
        ordering = ("id",)

    def __str__(self):
        """Show the title in the admin."""
        return self.title

    @property
    def tags(self):
        """Names of the tags this tutorial has."""
        return [tag for tag in TAGS if getattr(self, tag)]
