"use client";
import Link from "next/link";
import { AuthForm, AuthShell, Field, GoogleButton, PasswordField, link } from "@/components/auth/parts";

export default function Login() {
  return (
    <AuthShell
      title="Welcome back"
      sub="Pick up where you left off."
      foot={<p>New here? <Link href="/signup" className={link}>Create an account</Link></p>}
    >
      <AuthForm path="login" submit="Log in">
        <Field name="email" label="Email" type="email" required placeholder="name@example.com" autoComplete="email" />
        <PasswordField
          placeholder="Enter your password"
          autoComplete="current-password"
          aside={<Link href="/forgot-password" className={`${link} text-sm`}>Forgot password?</Link>}
        />
      </AuthForm>
      <GoogleButton />
    </AuthShell>
  );
}
