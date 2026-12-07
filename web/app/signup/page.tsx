"use client";
import Link from "next/link";
import { AuthForm, AuthShell, Field, GoogleButton, PasswordField, link } from "@/components/auth/parts";

export default function Signup() {
  return (
    <AuthShell
      title="Create your account"
      sub="Save what you learn, then show it in your own words."
      foot={
        <p>Have an account? <Link href="/login" className={link}>Log in</Link></p>
      }
    >
      <AuthForm path="register" submit="Create account">
        <Field name="name" label="Name" required placeholder="Your name" autoComplete="name" />
        <Field name="email" label="Email" type="email" required placeholder="name@example.com" autoComplete="email" />
        <PasswordField placeholder="Create a password" autoComplete="new-password" />
      </AuthForm>
      <GoogleButton />
      <p className="mt-3 text-center text-xs text-muted">
        By creating an account you agree to the <Link href="/terms" className={link}>terms</Link> and{" "}
        <Link href="/privacy" className={link}>privacy policy</Link>.
      </p>
    </AuthShell>
  );
}
