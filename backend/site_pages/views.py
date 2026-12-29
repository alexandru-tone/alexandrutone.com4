"""Serves the React shell with per-page <title> and meta tags, for search engines."""
import re

from django.conf import settings
from django.http import HttpResponse
from django.utils.html import escape
from django.views.decorators.http import require_safe

# Keep titles in sync with the useTitle() calls in frontend/src/pages.
PAGES = {
    "home": (
        "Alexandru Tone - Lead Developer | Engineering Manager | Python, PHP, AI/ML",
        "Alexandru Tone - Lead Developer and Engineering Manager with 13+ years in software "
        "(Python, PHP), moving into AI / ML engineering. Based in Bucharest.",
        "Alexandru Tone, lead developer, engineering manager, Python, PHP, Symfony, FastAPI, "
        "Flask, AI, machine learning, Bucharest",
    ),
    "contact": (
        "Alexandru Tone - contact",
        "Contact Alexandru Tone - email and social links.",
        "contact, email, LinkedIn, GitHub",
    ),
    "tutorials": (
        "Alexandru Tone - Tutorials",
        "Short JavaScript, PHP, MySQL, Linux and Python tutorials.",
        "web developer, tutorials, javascript, php, mysql, linux, python",
    ),
    "not_found": ("Page not found - Alexandru Tone", "Page not found.", ""),
}


def render_shell(name, status=200):
    """Return React's index.html with the title and meta tags of PAGES[name].

    Answers 503 if the frontend has not been built."""
    index = settings.FRONTEND_DIST / "index.html"
    if not index.is_file():
        return HttpResponse(
            "Frontend is not built. In development open the Vite server on port 5173.",
            status=503,
            content_type="text/plain",
        )
    title, description, keywords = (escape(v) for v in PAGES[name])
    html = index.read_text(encoding="utf-8")
    html = re.sub(r"<title>.*?</title>", lambda m: f"<title>{title}</title>", html, count=1, flags=re.S)
    meta = (
        f'<meta name="description" content="{description}">'
        f'<meta name="keywords" content="{keywords}">'
    )
    return HttpResponse(html.replace("</head>", meta + "</head>", 1), status=status)


@require_safe
def page(request, name):
    """A known page of the site (GET and HEAD only)."""
    return render_shell(name)


def not_found(request):
    """Any other URL: the React shell with a real 404 status."""
    return render_shell("not_found", status=404)
