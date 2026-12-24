"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase-server";

export async function createProject(form: FormData) {
  const supabase = await userClient();
  const { error } = await supabase.from("projects").insert({
    name: String(form.get("name")).trim(),
    format: String(form.get("format")),
    notes: String(form.get("notes") ?? "").trim(),
  });
  if (error) {
    console.error("createProject", error.code, error.message);
    redirect(`/studio?error=${encodeURIComponent(error.code || "unknown")}`);
  }
  revalidatePath("/studio");
  redirect("/studio");
}
