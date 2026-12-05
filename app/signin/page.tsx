import type { Metadata } from "next";
import { SignInForm } from "@/app/components/sign-in-form";
import { buildPageSEO } from "@/src/lib/seo";
import SchemaMarkup from "@/app/components/schema-markup";
import Breadcrumbs from "@/app/components/breadcrumbs";

export const metadata: Metadata = buildPageSEO({
  path: "/signin",
  type: "signin",
  noIndex: true
});

export default function SignInPage() {
  return (
    <>
      <SchemaMarkup
        includeWebPage
        pagePath="/signin"
        pageTitle="Sign In"
        pageDescription="Sign in to your PariShree Tours & Travels customer account."
        includeBreadcrumbs
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Sign In", url: "/signin" }
        ]}
      />
      <section className="signin-page">
        <div className="signin-card">
          <span className="eyebrow">Welcome back</span>
          <h1>Sign in</h1>
          <p>Access your PariShree travel account.</p>
          <SignInForm />
        </div>
      </section>
    </>
  );
}
