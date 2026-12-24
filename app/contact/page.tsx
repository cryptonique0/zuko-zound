export default function Page() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <main className="narrow">
      <h1>Contact</h1>
      {email ? <p>Email <a href={`mailto:${email}`}>{email}</a></p> : <p>Contact details coming soon.</p>}
    </main>
  );
}
