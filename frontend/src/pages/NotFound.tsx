import { Link } from "react-router";
import { useTitle } from "../useTitle";

/** Shown for URLs that match no page. */
export default function NotFound() {
  useTitle("Page not found - Alexandru Tone");
  return (
    <div className="col-md-12">
      <h1>Page not found</h1>
      <p>
        The requested page couldn't be located. Check the URL or <Link to="/">return to the homepage</Link>.
      </p>
    </div>
  );
}
