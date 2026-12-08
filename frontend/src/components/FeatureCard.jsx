import Link from "./Link.jsx";

// With a `to` prop the whole card becomes a link to that page.
export default function FeatureCard({ title, description, to }) {
  const content = (
    <>
      <h3>{title}</h3>
      <p>{description}</p>
    </>
  );

  return to ? (
    <Link to={to} className="card">
      {content}
    </Link>
  ) : (
    <article className="card">{content}</article>
  );
}
