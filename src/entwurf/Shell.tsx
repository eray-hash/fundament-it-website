import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { REFERENZEN } from "../data/industrie";
// Schriften liegen auf dem eigenen Server, es wird nichts von Google geladen.
import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import "./entwurf.css";

/** Solange der Entwurf neben der alten Seite läuft, hängen alle Seiten unter /entwurf. */
export const BASE = "/entwurf";
export const to = (path = "") => `${BASE}${path}` || "/";

export function useTitle(title: string) {
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} · Fundament IT`;
    return () => {
      document.title = prev;
    };
  }, [title]);
}

export function FMark() {
  return (
    <svg viewBox="0 0 512 672" role="img" aria-label="Fundament IT">
      <path d="M0,0 H512 V142 H144 V268 H430 V410 H144 V672 H0 Z" fill="currentColor" />
    </svg>
  );
}

/** Farbwelten. Gewählt ist Graphit, die übrigen bleiben über ?farbe=<name> erreichbar. */
const STANDARD_FARBE = "graphit";
export const FARBEN = [
  { id: "schwarz", label: "Schwarz", hex: "#09090a" },
  { id: "nachtblau", label: "Nachtblau", hex: "#0b1730" },
  { id: "petrol", label: "Petrol", hex: "#07252b" },
  { id: "tanne", label: "Tanne", hex: "#0d2319" },
  { id: "aubergine", label: "Aubergine", hex: "#1a102b" },
  { id: "graphit", label: "Graphit", hex: "#1c1b1a" },
];

/** Liest ?farbe=... und merkt sich die Wahl für die übrigen Seiten (nur in diesem Browser-Tab). */
export function useFarbe(): string {
  const [params] = useSearchParams();
  const raw = params.get("farbe");
  let farbe = FARBEN.some((f) => f.id === raw) ? (raw as string) : "";
  try {
    if (farbe) sessionStorage.setItem("ew-farbe", farbe);
    else farbe = sessionStorage.getItem("ew-farbe") ?? "";
  } catch {
    // privater Modus: dann gilt die Wahl nur für diese Seite
  }
  return FARBEN.some((f) => f.id === farbe) ? farbe : STANDARD_FARBE;
}

const NAV = [
  { href: to(), label: "Start" },
  { href: to("/leistungen"), label: "Leistungen" },
  { href: to("/industrie"), label: "Industrie" },
  { href: to("/check"), label: "Check" },
];

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const farbe = useFarbe();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);

  // Kopfzeile weicht beim Herunterscrollen aus und kommt beim Hochscrollen zurück,
  // damit sie nicht über dem Inhalt liegt.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="ew" data-farbe={farbe}>
      <a href="#inhalt" className="ew-skip">
        Zum Inhalt springen
      </a>
      <header className="ew-nav" data-away={away && !open ? "" : undefined}>
        <div className="ew-wrap ew-nav-row">
          <Link to={to()} className="ew-brand">
            <FMark />
            <span className="ew-mono">Fundament IT</span>
          </Link>
          <nav className="ew-links ew-mono" aria-label="Hauptnavigation">
            {NAV.map((n) => (
              <Link key={n.href} to={n.href} aria-current={pathname === n.href ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
            <a href="#kontakt">Kontakt</a>
          </nav>
          <button
            type="button"
            className="ew-menu-btn ew-mono"
            aria-expanded={open}
            aria-controls="ew-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Schließen" : "Menü"}
          </button>
        </div>
      </header>

      <div id="ew-menu" className="ew-menu" hidden={!open}>
        <nav className="ew-wrap" aria-label="Menü">
          {NAV.map((n) => (
            <Link key={n.href} to={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          <a href="#kontakt" onClick={() => setOpen(false)}>
            Kontakt
          </a>
        </nav>
      </div>

      <main id="inhalt">{children}</main>
    </div>
  );
}

/** Dunkler Seitenkopf für die Unterseiten: Kennzeile, große dünne Überschrift, optional Text und Knopf. */
export function PageHead({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <section className="ew-pagehead">
      <div className="ew-wrap ew-in">
        <p className="ew-mono ew-status" style={{ margin: 0 }}>
          <span className="ew-dot" />
          {label}
        </p>
        <h1 className="ew-h1 ew-h1-page">{title}</h1>
        {children && <div className="ew-hero-foot">{children}</div>}
      </div>
    </section>
  );
}

/** Die drei freigegebenen Kennzahlen. Die erste gilt für das gesamte Angebot. */
export const FAKTEN = [
  { n: "123+", l: "entwickelte Systeme für Büro und Produktion" },
  { n: "10+", l: "Jahre Erfahrung in der Industrieautomation" },
  { n: String(REFERENZEN.length), l: "Referenzbetriebe" },
];

/** Logos der Referenzbetriebe, auf Wunsch mit den Kennzahlen darüber (Startseite und Industrie). */
export function Referenzen({ intro, zahlen = true }: { intro?: string; zahlen?: boolean }) {
  return (
    <section id="referenzen" className="ew-light">
      <div className="ew-wrap ew-section">
        <p className="ew-mono ew-label-light" style={{ margin: 0 }}>
          Referenzen
        </p>
        <h2 className="ew-h2">In Betrieb.</h2>
        {intro && <p className="ew-intro ew-intro-light">{intro}</p>}
        {zahlen && (
          <div className="ew-facts">
            {FAKTEN.map((f) => (
              <div key={f.l}>
                <div className="ew-fact-n">{f.n}</div>
                <div className="ew-fact-l">{f.l}</div>
              </div>
            ))}
          </div>
        )}
        <div className="ew-logos">
          {REFERENZEN.map((r) => (
            <div key={r.name} className="ew-logo">
              <img src={r.logo} alt={r.name} loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Abschluss jeder Seite: Kontakt und Fußzeile. */
export function End({ title = "Welche Abläufe kosten euch am meisten Zeit?" }: { title?: string }) {
  return (
    <section id="kontakt" className="ew-rule-top">
      <div className="ew-wrap ew-end">
        <p className="ew-mono ew-label-dark" style={{ margin: 0 }}>
          Kontakt
        </p>
        <h2 className="ew-h2" style={{ maxWidth: "15ch" }}>
          {title}
        </h2>
        <a href="mailto:info@fundament-it.de" className="ew-mail">
          info@fundament-it.de
        </a>
        <dl className="ew-contact">
          <div>
            <dt className="ew-mono ew-label-dark">Ansprechpartner</dt>
            <dd>
              Eray Yesil
              <br />
              Gründer &amp; Geschäftsführer
            </dd>
          </div>
          <div>
            <dt className="ew-mono ew-label-dark">Telefon</dt>
            <dd>
              <a href="tel:+491704709952">0170 4709952</a>
            </dd>
          </div>
          <div>
            <dt className="ew-mono ew-label-dark">Standort</dt>
            <dd>
              Schwabstraße 3
              <br />
              89075 Ulm
            </dd>
          </div>
        </dl>
        <footer className="ew-foot ew-mono">
          <span>© 2026 Fundament IT UG (haftungsbeschränkt) i.G. · Ulm</span>
          <nav aria-label="Rechtliches">
            <Link to={to("/impressum")}>Impressum</Link>
            <Link to={to("/datenschutz")}>Datenschutz</Link>
          </nav>
        </footer>
      </div>
    </section>
  );
}
