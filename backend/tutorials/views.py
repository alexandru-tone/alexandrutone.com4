import html

from django.db.models import Q
from django.http import JsonResponse
from django.views.decorators.http import require_GET

from .models import TAGS, Tutorial

PAGE_SIZE = 5


def serialize(item):
    """Turn a Tutorial into the JSON object the React app expects."""
    # Older rows are stored HTML-escaped. React escapes on output, so send plain text.
    return {
        "id": item.id,
        "title": html.unescape(item.title),
        "tutorial": html.unescape(item.tutorial),
        "tags": item.tags,
    }


@require_GET
def tutorial_list(request):
    """?search=text&python=true&linux=true&after=<last id seen>. Selected tags are OR-ed."""
    queryset = Tutorial.objects.all()

    search = request.GET.get("search", "").strip()[:100]
    if search:
        condition = Q()
        # Match both the plain and the HTML-escaped spelling ("=>" and "=&gt;").
        for term in {search, html.escape(search, quote=False), html.escape(search)}:
            condition |= Q(title__icontains=term) | Q(tutorial__icontains=term)
        queryset = queryset.filter(condition)

    selected = [tag for tag in TAGS if request.GET.get(tag) == "true"]
    if selected:
        condition = Q()
        for tag in selected:
            condition |= Q(**{f"{tag}__gt": 0})
        queryset = queryset.filter(condition)

    after = request.GET.get("after", "")
    if after.isascii() and after.isdigit() and len(after) < 10:
        queryset = queryset.filter(id__gt=int(after))

    rows = list(queryset[: PAGE_SIZE + 1])
    page = rows[:PAGE_SIZE]
    return JsonResponse(
        {
            "results": [serialize(row) for row in page],
            "next": page[-1].id if len(rows) > PAGE_SIZE else None,
        }
    )
