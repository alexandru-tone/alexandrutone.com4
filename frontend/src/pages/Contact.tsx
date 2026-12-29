import SideLayout from "../components/SideLayout";
import { useTitle } from "../useTitle";

/** Ways to get in touch. */
export default function Contact() {
  useTitle("Alexandru Tone - contact");
  return (
    <SideLayout>
    <div className="jumbotron">
              <h1>Get in <span className="accent">touch</span></h1>
              <h3>Open to Lead / Senior Developer, AI / ML Engineer and Engineering Manager roles &mdash; Bucharest, hybrid or remote.</h3>
              <h3>The best way to reach me is by email or LinkedIn.</h3>
          </div>
          <div className="jumbotron">
              <h3>Email (Yahoo): <a href="mailto:alexandru.tone81@yahoo.com">alexandru.tone81@yahoo.com</a></h3>
              <h3>Email (Gmail): <a href="mailto:alexandru.tone81@gmail.com">alexandru.tone81@gmail.com</a></h3>
              <h3>Phone: <a href="tel:+40745263353">+40 745 263 353</a></h3>
              <h3>LinkedIn: <a href="https://www.linkedin.com/in/alexandru-tone/" target="_blank" rel="noopener">linkedin.com/in/alexandru-tone</a></h3>
              <h3>GitHub: <a href="https://github.com/alexandru-tone" target="_blank" rel="noopener">github.com/alexandru-tone</a></h3>
              <h3>Location: Bucharest, Romania</h3>
              <h3>Languages: Romanian, English, French</h3>
              <p><a className="btn btn-accent-outline" href="/media/cv/CV_Alexandru_Tone.pdf" target="_blank" rel="noopener">Download CV (PDF)</a></p>
          </div>
    </SideLayout>
  );
}
