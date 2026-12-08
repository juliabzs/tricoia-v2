import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import TricoAI from "./components/TricoAI";
import Sentinela from "./components/Sentinela";
import RadarGame from "./components/RadarGame";
import Familia from "./components/Familia";
import Ecossistema from "./components/Ecossistema";

export default function App() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem("trico-theme") || "dark"; } catch { return "dark"; } });
  const [pending, setPending] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("trico-theme", theme); } catch { /* ignore */ }
  }, [theme]);

  // Radar -> Auditor: preenche e roda a análise com 1 clique
  const testLink = (u) => {
    setPending(u);
    document.getElementById("auditor")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <Navbar theme={theme} setTheme={setTheme} />
      <main>
        <Hero />
        <TricoAI senior={theme === "senior"} pending={pending} onPendingDone={() => setPending(null)} />
        <Sentinela />
        <RadarGame onTest={testLink} />
        <Familia />
        <Ecossistema />
      </main>
      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        TRICO.IA v2.0 · Tech &amp; Studio TechLab · Ideathon FIAP + Start by Alura 2026
      </footer>
    </div>
  );
}
