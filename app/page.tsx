import Link from "next/link";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <h1>Say the sound.<br />Hear the song.</h1>
        <p>Describe a track in your own words. Zuko Zound makes it, and keeps it filed in your single, EP or album.</p>
        <p><Link href="/auth/sign-up" className="button">Start creating</Link></p>
        <div className="wave" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ height: `${20 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.17)) * 80}%` }} />)}
        </div>
      </section>
      <h2>How it works</h2>
      <ol className="steps">
        <li><h3>Start a project</h3><p>Name it, pick a release format and note your idea.</p></li>
        <li><h3>Describe a song</h3><p>Pick reggae, hip-hop or Afrobeats, then give the mood and subject.</p></li>
        <li><h3>Listen and keep</h3><p>Play it in your studio and open the MP3 to save it.</p></li>
      </ol>
    </main>
  );
}
