import usePath from "../hooks/usePath.js";
import Link from "./Link.jsx";

// Placeholder links: the Players, Fixtures and Intelligence pages are not built yet.
const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Players", href: "/players" },
  { label: "Fixtures", href: "/fixtures" },
  { label: "Intelligence", href: "/intelligence" },
];

// A link is "current" on its own page and on pages below it (e.g. /fixtures/arsenal).
function isCurrent(href, currentPath) {
  return href === currentPath || (href !== "/" && currentPath.startsWith(`${href}/`));
}

export default function Header() {
  const currentPath = usePath();

  return (
    <header className="header">
      <div className="container header-inner">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true" />
          Smart FPL
        </Link>
        <nav className="nav" aria-label="Main">
          {NAV_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              to={href}
              aria-current={isCurrent(href, currentPath) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link to="/signin" className="sign-in">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
          </svg>
          Sign In
        </Link>
      </div>
    </header>
  );
}
