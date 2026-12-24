"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { artistName, GENRES, type Genre } from "@/lib/genres";

type Track = { id: string; prompt: string };

export default function Generator({ projectId, tracks }: { projectId: string; tracks: Track[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [genre, setGenre] = useState<Genre>("reggae");
  const [name, setName] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, genre, prompt: form.get("prompt"), instrumental: form.has("instrumental") }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error);
      else router.refresh();
    } catch {
      setError("Connection problem. Try again.");
    }
    setBusy(false);
  }

  return (
    <div className="split">
      <form onSubmit={submit} className="panel">
        <h2>Make a song</h2>
        <label>Genre<select value={genre} onChange={(e) => { setGenre(e.target.value as Genre); setName(""); }}>
          {Object.entries(GENRES).map(([key, g]) => <option key={key} value={key}>{g.label}</option>)}
        </select></label>
        <button type="button" className="ghost" onClick={() => setName(artistName(genre))}>Generate artist name</button>
        {name && <p role="status">Artist name: <strong>{name}</strong></p>}
        <label>Describe it<textarea name="prompt" required minLength={5} maxLength={1000} rows={4}
          placeholder={GENRES[genre].example} /></label>
        <label className="check"><input type="checkbox" name="instrumental" /> Instrumental only</label>
        <button disabled={busy}>{busy ? "Starting…" : "Generate song"}</button>
        <p role="alert">{error}</p>
      </form>
      <section>
        {tracks.length ? tracks.map((t) => <Song key={t.id} track={t} />) : <p>Your songs will appear here.</p>}
      </section>
    </div>
  );
}

function Song({ track }: { track: Track }) {
  const [state, setState] = useState<{ status: string; url: string | null }>({ status: "pending", url: null });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    async function poll() {
      let next: typeof state = { status: "pending", url: null };
      try {
        const res = await fetch(`/api/tracks/${track.id}`);
        if (res.ok) next = await res.json();
      } catch {}
      if (stopped) return;
      setState(next);
      if (next.status === "pending") timer = setTimeout(poll, 8000);
    }
    poll();
    return () => { stopped = true; clearTimeout(timer); };
  }, [track.id]);

  return (
    <article className="item column">
      <p>{track.prompt}</p>
      {state.url ? <><audio controls src={state.url} /><a href={state.url}>Open MP3</a></>
        : <span>{state.status === "failed" ? "This song failed. Try again." : "Making your song…"}</span>}
    </article>
  );
}
