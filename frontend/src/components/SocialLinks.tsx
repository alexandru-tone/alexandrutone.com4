const LINKEDIN = "https://www.linkedin.com/in/alexandru-tone/";

/** LinkedIn and GitHub icons with the copyright line. */
export default function SocialLinks() {
  return (
    <div className="side-panel">
      <div className="sticky-top-links">
        <span className="topOrSide">
          <a href={LINKEDIN} target="_blank" rel="noopener">
            <img src="/media/images/Linkedin-64.png" width="40" alt="LinkedIn" />
          </a>
        </span>
        <span className="topOrSide">
          <a href="https://github.com/alexandru-tone" target="_blank" rel="noopener">
            <img src="/media/images/GitHub-64.png" width="40" alt="GitHub" />
          </a>
        </span>
        <span className="topOrSide" id="copyright">
          <a href={LINKEDIN} target="_blank" rel="noopener">
            &copy; 2014 - {new Date().getFullYear()} Alexandru Tone
          </a>
        </span>
      </div>
    </div>
  );
}
