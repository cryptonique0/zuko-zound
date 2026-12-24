import Link from "next/link";
import { userClient } from "@/lib/supabase-server";
import { createProject } from "./actions";
import { logOut } from "../auth/actions";

export default async function Studio({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const { data: projects } = await (await userClient())
    .from("projects").select("id,name,format").order("created_at", { ascending: false });
  return (
    <main>
      <div className="row"><h1>Your studio</h1><form action={logOut}><button className="ghost">Log out</button></form></div>
      {error && <p role="alert">Could not create the project (error {error}). Check the database setup.</p>}
      <div className="split">
        <form action={createProject} className="panel">
          <h2>New project</h2>
          <label>Name<input name="name" required maxLength={100} /></label>
          <label>Release format<select name="format">
            <option value="single">Single</option><option value="ep">EP</option><option value="album">Album</option>
          </select></label>
          <label>Creative notes (optional)<textarea name="notes" maxLength={2000} rows={3} /></label>
          <button>Create project</button>
        </form>
        <section>
          {projects?.length ? projects.map((p) => (
            <Link key={p.id} href={`/studio/${p.id}`} className="item">
              <strong>{p.name}</strong><span>{p.format.toUpperCase()}</span>
            </Link>
          )) : <p>No projects yet. Create your first one.</p>}
        </section>
      </div>
    </main>
  );
}
