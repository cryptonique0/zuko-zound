"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase-server";

export type AuthState = { message: string };

export async function logIn(_: AuthState, form: FormData): Promise<AuthState> {
  const { error } = await (await userClient()).auth.signInWithPassword({
    email: String(form.get("email")),
    password: String(form.get("password")),
  });
  if (error) return { message: error.message };
  redirect("/studio");
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const origin = (await headers()).get("origin") ?? "";
  const { data, error } = await (await userClient()).auth.signUp({
    email: String(form.get("email")),
    password: String(form.get("password")),
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { message: error.message };
  if (data.session) redirect("/studio");
  return { message: "Check your email for a confirmation link." };
}

export async function logOut() {
  await (await userClient()).auth.signOut();
  redirect("/");
}
