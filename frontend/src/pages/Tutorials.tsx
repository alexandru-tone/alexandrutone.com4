import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import SideLayout from "../components/SideLayout";
import { useTitle } from "../useTitle";

const TAGS = ["javascript", "php", "mysql", "linux", "python"];

interface Tutorial {
  id: number;
  title: string;
  tutorial: string;
  tags: string[];
}

interface Page {
  results: Tutorial[];
  next: number | null;
}

// Keyed by the query string in the parent, so a new search or filter starts from scratch.
function TutorialList({ query }: { query: string }) {
  const [items, setItems] = useState<Tutorial[]>([]);
  const [next, setNext] = useState<number | null>(0); // 0: nothing loaded yet; null: no more
  const [failed, setFailed] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);

  /** Fetch the page after the given id and append it. Ignored while a request is running. */
  const load = useCallback(
    async (after: number) => {
      if (request.current) return;
      const controller = (request.current = new AbortController());
      const params = new URLSearchParams(query);
      if (after) params.set("after", String(after));
      try {
        const response = await fetch(`/api/tutorials?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error(response.statusText);
        const page: Page = await response.json();
        setItems((old) => [...old, ...page.results]);
        setNext(page.next);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (request.current === controller) request.current = null;
      }
    },
    [query],
  );

  useEffect(
    () => () => {
      request.current?.abort();
      request.current = null;
    },
    [],
  );

  // Infinite scroll: the observer is recreated after each page, so it fires again
  // while the end of the list is still on screen.
  useEffect(() => {
    if (next === null || failed || !sentinel.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && load(next),
      { rootMargin: "150px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [next, failed, load]);

  return (
    <div id="tutorials">
      {items.map((item) => (
        <article key={item.id} className={`tutorials jumbotron ${item.tags.join(" ")}`}>
          {item.title}
          <pre>{item.tutorial}</pre>
        </article>
      ))}
      {next === null && items.length === 0 && <p className="jumbotron">No tutorials match.</p>}
      {failed && (
        <p className="alert alert-danger">
          Could not load tutorials.{" "}
          <button type="button" className="btn btn-default" onClick={() => setFailed(false)}>
            Try again
          </button>
        </p>
      )}
      {next !== null && !failed && (
        <div ref={sentinel}>
          <img src="/media/images/giphy.webp" alt="Loading" />
        </div>
      )}
    </div>
  );
}

/** Tag filters plus the list; the URL holds the current search and tags. */
export default function Tutorials() {
  useTitle("Alexandru Tone - Tutorials");
  const [params, setParams] = useSearchParams();

  /** Add or remove a tag filter in the URL. */
  function toggle(tag: string, checked: boolean) {
    const next = new URLSearchParams(params);
    if (checked) next.set(tag, "true");
    else next.delete(tag);
    setParams(next, { replace: true });
  }

  const filters = (
    <div className="side-panel">
      <p className="side-title">Filter by tag</p>
      <div className="sticky-top-tags">
        {TAGS.map((tag) => (
          <span key={tag} className="topOrSide">
            <input
              type="checkbox"
              className="tags"
              id={tag}
              checked={params.get(tag) === "true"}
              onChange={(e) => toggle(tag, e.target.checked)}
            />
            <label htmlFor={tag}>{tag}</label>
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <SideLayout side={filters}>
      <TutorialList key={params.toString()} query={params.toString()} />
    </SideLayout>
  );
}
