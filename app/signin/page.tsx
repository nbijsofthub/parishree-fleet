import type { Metadata } from "next";
import { SignInForm } from "@/app/components/sign-in-form";

export const metadata: Metadata = { title: "Sign In" };

export default function SignInPage() {
  return (
    <section className="signin-page">
      <div className="signin-card">
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in</h1>
        <p>Access your PariShree travel account.</p>
        <SignInForm />
      </div>
    </section>
  );
}
