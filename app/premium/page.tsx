export const metadata = { title: "Premium" };
const tiers = [
  { n: "Free", p: "$0", f: ["Stream everything", "Ads between sessions", "Favorites on this device"] },
  { n: "Premium", p: "$4.99 / month", f: ["No ads", "Long-play sessions", "Exclusive releases", "Downloads where licensed"] },
  { n: "Supporter", p: "Tip any amount", f: ["Help fund new releases", "Name in the credits"] },
];
export default function Premium() {
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-extrabold">Premium</h1>
      <p className="mt-2 text-dim">Prices are placeholders. Payments open once a provider is connected.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {tiers.map((t) => (
          <section key={t.n} className="rounded-lg bg-slate2 p-6">
            <h2 className="font-display text-xl font-bold">{t.n}</h2>
            <p className="mt-1 text-gold">{t.p}</p>
            <ul className="mt-4 space-y-1 text-sm text-mist/80">{t.f.map((x) => <li key={x}>{x}</li>)}</ul>
            <button disabled className="mt-5 w-full rounded bg-white/10 py-2 text-dim">Payments coming soon</button>
          </section>
        ))}
      </div>
    </div>
  );
}
