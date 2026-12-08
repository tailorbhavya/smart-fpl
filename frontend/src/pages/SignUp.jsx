import { useRef } from "react";
import Link from "../components/Link.jsx";

// Frontend-only placeholder: nothing is sent anywhere and no account is created yet.
export default function SignUp() {
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  // Shows the browser's own error bubble on submit if the two passwords differ.
  function checkPasswordsMatch() {
    const mismatch = passwordRef.current.value !== confirmRef.current.value;
    confirmRef.current.setCustomValidity(mismatch ? "Passwords do not match" : "");
  }

  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <section className="auth">
      <div className="auth-card">
        <h1>Create Account</h1>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              name="name"
              placeholder="Your full name"
              autoComplete="name"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="Create a password"
              autoComplete="new-password"
              ref={passwordRef}
              onChange={checkPasswordsMatch}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type="password"
              name="confirmPassword"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              ref={confirmRef}
              onChange={checkPasswordsMatch}
              required
            />
          </div>

          <button type="submit" className="auth-submit">
            Sign Up
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/signin" className="auth-link">
            Sign In
          </Link>
        </p>
      </div>
    </section>
  );
}
