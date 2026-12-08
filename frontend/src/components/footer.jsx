
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h2>Smart FPL</h2>
            <p>An independent FPL analytics project.</p>
          </div>

          <div className="footer-column">
            <h3>Explore</h3>

            <a href="/">Home</a>
            <a href="/players">Players</a>
            <a href="/fixtures">Fixtures</a>
            <a href="/intelligence">Intelligence</a>
          </div>

          <div className="footer-column">
            <h3>Project</h3>

            <span>About</span>
            <span>GitHub</span>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Smart FPL
          </p>

          <p>
            Not affiliated with the Premier League.
          </p>
        </div>
      </div>
    </footer>
  );
}