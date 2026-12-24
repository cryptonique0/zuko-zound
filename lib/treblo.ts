// All music-provider code lives here, so another provider can be swapped in.
const BASE = "https://api.treblo.com/v1";
const auth = () => ({ Authorization: `Bearer ${process.env.TREBLO_API_KEY}` });

export async function startSong(prompt: string, instrumental: boolean) {
  const res = await fetch(`${BASE}/generations/v3`, {
    method: "POST",
    headers: { ...auth(), "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, instrumental, output_format: "mp3", output_bit_rate: 128 }),
  });
  if (!res.ok) throw new Error(`Treblo ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.task_id as string;
}

export async function getSong(taskId: string) {
  const res = await fetch(`${BASE}/generations/${encodeURIComponent(taskId)}`, {
    headers: auth(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Treblo ${res.status}`);
  return (await res.json()) as { status: string; song_paths: string[] | null };
}
