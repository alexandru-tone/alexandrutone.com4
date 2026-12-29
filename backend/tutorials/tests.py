import tempfile
from pathlib import Path

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings

from .models import Tutorial
from .views import PAGE_SIZE


def make(title, text="body", **tags):
    """Create a tutorial with only the fields a test cares about."""
    return Tutorial.objects.create(title=title, slug=title.lower(), short="s", tutorial=text, **tags)


class TutorialApiTests(TestCase):
    """Paging, tag filtering and search of /api/tutorials."""
    def get(self, **params):
        """Call the API, expect success and return the JSON."""
        response = self.client.get("/api/tutorials", params)
        self.assertEqual(response.status_code, 200)
        return response.json()

    def titles(self, **params):
        """Titles returned for the given query."""
        return [row["title"] for row in self.get(**params)["results"]]

    def test_pages_by_last_id(self):
        """The next page starts after the last id of the previous one."""
        for i in range(PAGE_SIZE + 2):
            make(f"t{i}")
        first = self.get()
        self.assertEqual(len(first["results"]), PAGE_SIZE)
        second = self.get(after=first["next"])
        self.assertEqual([r["title"] for r in second["results"]], ["t5", "t6"])
        self.assertIsNone(second["next"])

    def test_selected_tags_are_ored_and_any_positive_value_counts(self):
        """Old tag values such as 3 still count as tagged."""
        make("a", php=3)
        make("b", python=1)
        make("c", linux=1)
        self.assertEqual(self.titles(php="true", python="true"), ["a", "b"])
        self.assertEqual(self.get(php="true")["results"][0]["tags"], ["php"])

    def test_search_matches_escaped_rows_and_returns_plain_text(self):
        """Rows stored HTML-escaped are found and returned unescaped."""
        make("arrow", "a =&gt; b")
        make("other")
        rows = self.get(search="=>")["results"]
        self.assertEqual([r["tutorial"] for r in rows], ["a => b"])

    def test_search_is_combined_with_tags(self):
        """Search narrows the tag filter rather than replacing it."""
        make("a", "needle", php=1)
        make("b", "needle", linux=1)
        self.assertEqual(self.titles(search="needle", linux="true"), ["b"])

    def test_bad_cursor_is_ignored(self):
        """A malformed 'after' value must not cause an error."""
        make("a")
        for value in ("x", "²", "9" * 40):
            self.assertEqual(self.titles(after=value), ["a"])


class PageTests(TestCase):
    """Server-side page titles, status codes and admin access."""
    def setUp(self):
        """Stand in a minimal built frontend, so tests don't need npm."""
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        Path(directory.name, "index.html").write_text("<head><title>x</title></head>")
        override = override_settings(FRONTEND_DIST=Path(directory.name))
        override.enable()
        self.addCleanup(override.disable)

    def test_pages_have_their_own_title_and_description(self):
        """Search engines see per-page tags."""
        response = self.client.get("/contact")
        self.assertContains(response, "<title>Alexandru Tone - contact</title>")
        self.assertContains(response, 'name="description"')

    def test_unknown_page_is_404(self):
        """Unknown URLs are not reported as successful pages."""
        self.assertEqual(self.client.get("/nope").status_code, 404)

    def test_old_login_url_redirects_to_admin(self):
        """Bookmarks of the old /login keep working."""
        self.assertRedirects(self.client.get("/login"), "/admin/login/", fetch_redirect_response=False)

    def test_admin_login_with_email(self):
        """A superuser logs in by email and reaches the tutorials admin."""
        get_user_model().objects.create_superuser("a@example.com", "not-a-real-password")
        self.assertTrue(self.client.login(email="a@example.com", password="not-a-real-password"))
        self.assertEqual(self.client.get("/admin/tutorials/tutorial/").status_code, 200)
