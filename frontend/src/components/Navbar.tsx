import { FormEvent, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router";

/** Top bar: page links, mobile menu and the tutorial search box. */
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [params] = useSearchParams();
  const { pathname, key } = useLocation();
  const navigate = useNavigate();
  const current = params.get("search") ?? "";
  const [search, setSearch] = useState(current);

  useEffect(() => setSearch(current), [current]);
  useEffect(() => setOpen(false), [key]);

  /** Open the tutorials page filtered by the typed text. */
  function submit(event: FormEvent) {
    event.preventDefault();
    // Keep the selected tags when searching from the tutorials page.
    const next = new URLSearchParams(pathname === "/tutorials" ? params : undefined);
    if (search.trim()) next.set("search", search.trim());
    else next.delete("search");
    navigate({ pathname: "/tutorials", search: next.toString() });
  }

  const links = [
    ["/", "Home"],
    ["/contact", "Contact"],
    ["/tutorials", "Tutorials"],
  ];

  return (
    <nav className="navbar navbar-inverse navbar-fixed-top">
      <div className="container">
        <div className="navbar-header">
          <button
            type="button"
            className="navbar-toggle"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            <span className="icon-bar" />
            <span className="icon-bar" />
            <span className="icon-bar" />
          </button>
          <Link className="navbar-brand" to="/">
            Alexandru <span className="brand-accent">Țone</span>
          </Link>
        </div>
        <div className={`collapse navbar-collapse${open ? " in" : ""}`}>
          <ul className="nav navbar-nav">
            {links.map(([to, label]) => (
              <li key={to} className={pathname === to ? "active" : undefined}>
                <NavLink to={to}>{label}</NavLink>
              </li>
            ))}
          </ul>
          <form className="navbar-form navbar-right nav-search" role="search" onSubmit={submit}>
            <div className="nav-search-box">
              <input
                type="text"
                className="form-control"
                placeholder="Search tutorials"
                aria-label="Search tutorials"
                maxLength={100}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="nav-search-btn" aria-label="Search">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <circle cx="10" cy="10" r="6.5" />
                  <line x1="15" y1="15" x2="21" y2="21" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </nav>
  );
}
