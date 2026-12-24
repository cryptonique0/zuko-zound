"use client";
import Link from "next/link";
import { useActionState } from "react";
import { logIn, signUp } from "@/app/auth/actions";

export default function AuthForm({ mode }: { mode: "login" | "sign-up" }) {
  const isLogin = mode === "login";
  const [state, action, busy] = useActionState(isLogin ? logIn : signUp, { message: "" });
  return (
    <main className="narrow">
      <h1>{isLogin ? "Welcome back" : "Create your account"}</h1>
      <form action={action} className="panel">
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" required minLength={8}
          autoComplete={isLogin ? "current-password" : "new-password"} /></label>
        <button disabled={busy}>{busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}</button>
        <p role="status">{state.message}</p>
      </form>
      <p>{isLogin ? <>New here? <Link href="/auth/sign-up">Create an account</Link></>
        : <>Have an account? <Link href="/auth/login">Log in</Link></>}</p>
    </main>
  );
}
