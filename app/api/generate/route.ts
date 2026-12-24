import { NextResponse } from "next/server";
import { adminClient, userClient } from "@/lib/supabase-server";
import { GENRES, isGenre } from "@/lib/genres";
import { startSong } from "@/lib/treblo";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const { data: { user } } = await (await userClient()).auth.getUser();
  if (!user) return fail("Please log in.", 401);

  const body = await req.json().catch(() => null);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (prompt.length < 5 || prompt.length > 1000) return fail("Describe the song in 5 to 1000 characters.", 400);
  if (typeof body?.projectId !== "string") return fail("Missing project.", 400);
  const instrumental = body.instrumental === true;
  const requested: unknown = body.genre;
  const genre = isGenre(requested) ? requested : "reggae";

  const admin = adminClient();
  const { data: id, error } = await admin.rpc("reserve_track", {
    p_user: user.id,
    p_project: body.projectId,
    p_prompt: `${GENRES[genre].label}: ${prompt}`,
    p_instrumental: instrumental,
    p_user_limit: Number(process.env.DAILY_SONGS_PER_USER ?? 2),
    p_total_limit: Number(process.env.DAILY_SONGS_TOTAL ?? 10),
  });
  if (error) {
    if (error.message.includes("USER_LIMIT")) return fail("You've reached today's song limit.", 429);
    if (error.message.includes("TOTAL_LIMIT")) return fail("The studio is full for today. Try tomorrow.", 429);
    return fail("Could not start the song.", 400);
  }

  try {
    const taskId = await startSong(`${GENRES[genre].style}. ${prompt}`, instrumental);
    await admin.from("tracks").update({ task_id: taskId }).eq("id", id);
    return NextResponse.json({ id });
  } catch (e) {
    console.error(e);
    await admin.from("tracks").update({ status: "failed" }).eq("id", id);
    return fail("The music service is unavailable. Try again later.", 502);
  }
}
