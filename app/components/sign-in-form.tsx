"use client";

import { useState, type FormEvent } from "react";

export function SignInForm() {
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Sign-in is not connected yet. No credentials were sent or stored.");
  }

  return (
    <form className="booking-form-modal signin-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="signin-email">Email</label>
        <div className="input-icon">
          <span aria-hidden="true">@</span>
          <input id="signin-email" name="email" type="email" autoComplete="username" required />
        </div>
      </div>
      <div className="form-group">
        <label htmlFor="signin-password">Password</label>
        <div className="input-icon">
          <span aria-hidden="true">•</span>
          <input id="signin-password" name="password" type="password" autoComplete="current-password" required />
        </div>
      </div>
      <button type="submit" className="btn-primary">Sign In</button>
      {notice && <p className="form-status" role="alert">{notice}</p>}
    </form>
  );
}
