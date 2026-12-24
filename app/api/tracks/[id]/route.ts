import { NextResponse } from "next/server";
import { adminClient, userClient } from "@/lib/supabase-server";
import { getSong } from "@/lib/treblo";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  // Row security means this only finds the caller's own track.
  const { data: track } = await (await userClient())
    .from("tracks").select("id,status,task_id,audio_path,user_id").eq("id", id).maybeSingle();
  if (!track) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const admin = adminClient();
  let { status, audio_path } = track;

  if (status === "pending" && track.task_id) {
    try {
      const song = await getSong(track.task_id);
      if (song.status === "FAILURE") {
        status = "failed";
        await admin.from("tracks").update({ status }).eq("id", id);
      } else if (song.status === "SUCCESS" && song.song_paths?.[0]) {
        // Provider links expire after about a week, so keep our own copy.
        const file = await fetch(song.song_paths[0]);
        if (!file.ok) throw new Error("Download failed");
        const path = `${track.user_id}/${id}.mp3`;
        const { error } = await admin.storage.from("songs")
          .upload(path, await file.arrayBuffer(), { contentType: "audio/mpeg", upsert: true });
        if (error) throw error;
        status = "ready";
        audio_path = path;
        await admin.from("tracks").update({ status, audio_path }).eq("id", id);
      }
    } catch (e) {
      console.error(e); // stay pending; the next poll retries
    }
  }

  let url: string | null = null;
  if (status === "ready" && audio_path) {
    const { data } = await admin.storage.from("songs").createSignedUrl(audio_path, 3600);
    url = data?.signedUrl ?? null;
  }
  return NextResponse.json({ status, url });
}
