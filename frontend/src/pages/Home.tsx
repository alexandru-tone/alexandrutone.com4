import { Link } from "react-router";
import SideLayout from "../components/SideLayout";
import { useTitle } from "../useTitle";

/** Landing page: introduction, experience and skills. */
export default function Home() {
  useTitle("Alexandru Tone - Lead Developer | Engineering Manager | Python, PHP, AI/ML");
  return (
    <SideLayout>
    <div className="jumbotron">
              <h1>Alexandru <span className="accent">Țone</span></h1>
              <h2>Lead Developer &amp; Engineering Manager</h2>
              <h3>Python | PHP | AI / ML &mdash; Bucharest, Romania</h3>
              <p>
                  13+ years building and leading software teams. I built Recommerce Group's Romanian engineering
                  team from scratch to ~10 developers, AI and QA engineers, and I'm now moving from PHP / Python
                  development towards AI / ML engineering.
              </p>
              <p>
                  <Link className="btn btn-accent" to="/contact">Get in touch</Link>{" "}
                  <a className="btn btn-accent-outline" href="/media/cv/CV_Alexandru_Tone.pdf" target="_blank" rel="noopener">Download CV (PDF)</a>
              </p>
          </div>
  
          <div className="jumbotron">
              <h1><span className="accent">What I do</span></h1>
              <h3><span className="accent">Lead engineering teams</span> &mdash; hiring, mentoring, promotions, Agile / Kanban, cross-border work with French HQ in English and French.</h3>
              <h3><span className="accent">Ship back-end systems</span> &mdash; Python (Flask, FastAPI, Pydantic, pytest) and PHP (Symfony, Laravel), from design to production.</h3>
              <h3><span className="accent">Bring AI into delivery</span> &mdash; Claude Code and GitHub Copilot for apps and test automation; Computer Vision pipelines on AWS SageMaker AI.</h3>
          </div>
  
          <div className="jumbotron">
              <h1><span className="accent">Experience</span></h1>
              <h3><strong>Engineering Manager Romania</strong>, Recommerce Group <small>Oct 2025 &ndash; Present</small></h3>
              <h3><strong>Lead Developer | Manager</strong>, Recommerce Group <small>Nov 2021 &ndash; Oct 2025</small></h3>
              <h3><strong>Lead Full-stack PHP Developer</strong>, Ericsson <small>Jun 2020 &ndash; Nov 2021</small></h3>
              <h3><strong>Senior Full-stack PHP Developer</strong>, Gameloft <small>2019 &ndash; 2020</small></h3>
              <h3><strong>Senior Full-stack PHP Developer</strong>, Bandai Namco Entertainment Romania <small>2017 &ndash; 2019</small></h3>
              <p><a href="/media/cv/CV_Alexandru_Tone.pdf" target="_blank" rel="noopener">Full history in my CV &rarr;</a></p>
          </div>
  
          <div className="jumbotron">
              <h1><span className="accent">Core skills</span></h1>
              <h3><strong>AI tools:</strong> Claude Code, GitHub Copilot, AI-assisted coding, test automation</h3>
              <h3><strong>Backend:</strong> Python, PHP, Symfony, Laravel, REST APIs, Doctrine</h3>
              <h3><strong>Frontend:</strong> JavaScript, TypeScript, Vue.js, React</h3>
              <h3><strong>Data / Cloud:</strong> MySQL / MariaDB, Redis, BigQuery, Redshift, AWS, Docker</h3>
              <h3><strong>Languages:</strong> Romanian (native), English (full professional), French (B2)</h3>
          </div>
  
          <div className="jumbotron">
              <h1><span className="accent">Open to</span></h1>
              <h3>Lead / Senior Developer, AI / ML Engineer and Engineering Manager roles &mdash; Bucharest, hybrid or remote.</h3>
              <blockquote>
                  &ldquo;A humble, trustworthy, and tenacious engineering manager with a genuinely people-first approach.&rdquo;
                  <footer>Damien Pitard, Head of Engineering, Recommerce</footer>
              </blockquote>
          </div>
    </SideLayout>
  );
}
