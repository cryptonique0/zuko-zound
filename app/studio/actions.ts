"use server";
import { revalidatePath } from "next/cache";
import { userClient } from "@/lib/supabase-server";

export async function createProject(form: FormData) {
  const supabase = await userClient();
  const { error } = await supabase.from("projects").insert({
    name: String(form.get("name")).trim(),
    format: String(form.get("format")),
    notes: String(form.get("notes") ?? "").trim(),
  });
  if (error) throw new Error("Could not create the project.");
  revalidatePath("/studio");
}
