const WORDS = ["Real-time 3D", "Ten paint colours", "Four finishes", "Forged wheels", "Carbon-ceramic brakes", "Bespoke leather", "Live pricing", "Private test drives"];
export default function Marquee() {
  const row = [...WORDS, ...WORDS];
  return (
    <div className="marquee" aria-hidden data-nav="light">
      <div className="marquee-track">
        {row.map((w, i) => <span key={i}>{w}</span>)}
      </div>
    </div>
  );
}
