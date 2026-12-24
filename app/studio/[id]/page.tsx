import Link from "next/link";
import { notFound } from "next/navigation";
import Generator from "@/components/generator";
import { userClient } from "@/lib/supabase-server";

export default async function Project({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await userClient();
  const { data: project } = await db.from("projects").select("*").eq("id", id).maybeSingle();
  if (!project) notFound();
  const { data: tracks } = await db.from("tracks")
    .select("id,prompt").eq("project_id", id).order("created_at", { ascending: false });
  return (
    <main>
      <p><Link href="/studio">← All projects</Link></p>
      <h1>{project.name}</h1>
      <p>{project.format.toUpperCase()}{project.notes && ` · ${project.notes}`}</p>
      <Generator projectId={id} tracks={tracks ?? []} />
    </main>
  );
}
