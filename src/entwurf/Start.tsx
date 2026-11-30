import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Scene3D, { type Motif } from "./Scene3D";
import { End, FAKTEN, Referenzen, Shell, to, useFarbe, useTitle } from "./Shell";

type HeroKind = Motif | "produkte";

// Gewählt ist das Fließband. Die übrigen Motive bleiben über ?hero=<name> erreichbar.
const MOTIVE: HeroKind[] = [
  "fliessband",
  "schichten",
  "pfaehle",
  "lamellen",
  "module",
  "linien",
  "ringe",
  "halle",
  "leiterbahnen",
  "produkte",
];

// Die Erklärungen folgen den Beschreibungen, die unser Industriepartner selbst zu diesen Systemen gibt.
const SHOTS = [
  {
    src: "/projekte/scada-extruder.webp",
    cap: "Leitstand · Extruder-Linie",
    text: "Die Linie in Echtzeit: Zustände, Messwerte und Störungen auf einem Bild.",
  },
  {
    src: "/projekte/scada-3d.webp",
    cap: "3D-Ansicht · Pelletpresse",
    text: "Die Anlage als 3D-Modell. So versteht sie auch, wer keinen Schaltplan liest.",
  },
  {
    src: "/projekte/bericht.webp",
    cap: "Produktionsbericht",
    text: "Produktionsdaten ausgewertet, als Bericht mit Kennzahlen statt als Excel-Liste.",
  },
  {
    src: "/projekte/scada-presse.webp",
    cap: "Leitstand · Presse und Silos",
    text: "Presse, Förderwege und Silos live überwacht und vom Leitstand aus gesteuert.",
  },
  {
    src: "/projekte/scada-web.webp",
    cap: "Web-Leitstand",
    text: "Dieselbe Übersicht im Browser und auf dem Handy, von überall erreichbar.",
  },
  {
    src: "/projekte/scada-verpackung.webp",
    cap: "Leitstand · Verpackung",
    text: "Silos, Förderwege und Absacklinien, jede Linie mit eigenem Start und Stopp.",
  },
];

const STATEMENT =
  "Wir automatisieren, was im Betrieb jeden Tag Zeit kostet. Im Büro sind das Telefon, E-Mail, Kundenverwaltung und Buchhaltung. In der Halle sind es Leitsysteme, Steuerung und Daten.";

// Systeme aus eigener Entwicklung. "live" heißt: läuft bei einem Betrieb im Alltag.
// Kundennamen werden bewusst nicht genannt, nur die Branche.
const GEBAUT: { title: string; text: string; status: string; live: boolean }[] = [
  {
    title: "CRM und Unternehmenssoftware",
    text: "Kundenakten, Aufgaben, Postfächer, Angebote und Rechnungen in einem System, mit Rechten je Abteilung.",
    status: "Im Einsatz · Unternehmensgruppe",
    live: true,
  },
  {
    title: "Lead-CRM mit Telefonie",
    text: "Neue Anfragen kommen automatisch an, werden im Team verteilt und direkt aus dem System angerufen. Wiedervorlagen und Kennzahlen gehören dazu.",
    status: "Im Einsatz · Versicherungsvertrieb",
    live: true,
  },
  {
    title: "KI-Assistent im CRM",
    text: "Fragen stellen und Aufgaben anlegen per Chat, Telegram oder Sprachnachricht. Jeden Morgen kommt ein Tagesbriefing.",
    status: "Im Einsatz",
    live: true,
  },
  {
    title: "Gesprächsprotokoll per KI",
    text: "Schreibt Telefonate mit und fasst sie zusammen: Themen, Vereinbarungen und offene Punkte.",
    status: "Im CRM eingebaut",
    live: true,
  },
  {
    title: "Kontoauszug-Auswertung",
    text: "Kontoauszug als PDF oder Foto hochladen. Die KI ordnet die Buchungen und liefert eine fertige Excel-Auswertung.",
    status: "Im Testbetrieb",
    live: false,
  },
  {
    title: "Immobilien-Radar",
    text: "Durchsucht dreimal täglich ein Anzeigenportal, vergleicht Preise je Region und bewertet jedes Angebot.",
    status: "Im Einsatz · über 5.000 Angebote erfasst",
    live: true,
  },
  {
    title: "Projekt-Dashboard",
    text: "Projekte und Aufgaben aller Bereiche auf einem Brett, als App auf dem Handy installierbar.",
    status: "Im Einsatz",
    live: true,
  },
  {
    title: "Live-Verkaufsassistent",
    text: "Hört im Verkaufsgespräch mit, erkennt Einwände und schlägt passende Antworten vor.",
    status: "Prototyp",
    live: false,
  },
  {
    title: "Websites",
    text: "Firmenauftritte mit Rechtstexten, lokal eingebundenen Schriften und Einrichtung für Suchmaschinen.",
    status: "Im Einsatz",
    live: true,
  },
];

/** Text, dessen Wörter sich beim Scrollen nacheinander "einschalten". */
function Statement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.35;
      const p = (start - r.top) / (start - end + r.height * 0.6);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const poll = window.setInterval(update, 300);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.clearInterval(poll);
    };
  }, []);

  return (
    <p ref={ref} className="ew-statement">
      {words.map((w, i) => (
        <span key={i} style={{ opacity: progress * words.length > i ? 1 : 0.22 }}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

/** Bildband, das sich von Hand verschieben lässt: Wischen, Trackpad, Ziehen mit der Maus oder die Pfeile. */
function Reel() {
  const ref = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // Die Breite steht erst fest, wenn die Bilder geladen sind ("load" steigt nicht auf, daher in der Capture-Phase).
    el.addEventListener("load", update, true);

    // Ziehen mit der Maus. Auf Touch-Geräten wischt der Browser von selbst.
    let down = false;
    let moved = false;
    let x0 = 0;
    let left0 = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      x0 = e.clientX;
      left0 = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) < 4) return;
      moved = true;
      el.dataset.drag = "";
      el.scrollLeft = left0 - dx;
    };
    const onUp = () => {
      down = false;
      delete el.dataset.drag;
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("scroll", update);
      el.removeEventListener("load", update, true);
      window.removeEventListener("resize", update);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  // Die Pfeile springen zum Anfang des nächsten oder vorherigen Bildes.
  const step = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    const starts = Array.from(el.querySelectorAll("figure"), (f) => f.offsetLeft - el.offsetLeft - pad);
    const here = el.scrollLeft;
    const target = dir === 1 ? starts.find((x) => x > here + 4) : starts.reverse().find((x) => x < here - 4);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: target ?? (dir === 1 ? el.scrollWidth : 0), behavior: still ? "auto" : "smooth" });
  };

  return (
    <div id="projekte" className="ew-reel">
      <div className="ew-wrap ew-reel-head">
        <p className="ew-mono ew-label-light">Aus laufenden Anlagen</p>
        <div className="ew-reel-nav">
          <button type="button" aria-label="Vorherige Bilder" disabled={ends.start} onClick={() => step(-1)}>
            ←
          </button>
          <button type="button" aria-label="Weitere Bilder" disabled={ends.end} onClick={() => step(1)}>
            →
          </button>
        </div>
      </div>
      <div ref={ref} className="ew-reel-track" tabIndex={0} role="group" aria-label="Bilder aus laufenden Anlagen">
        {SHOTS.map((s) => (
          <figure key={s.src}>
            <img src={s.src} alt={s.cap} loading="lazy" draggable={false} />
            <figcaption>
              <span className="ew-mono">{s.cap}</span>
              <p>{s.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function HeroVisual({ kind }: { kind: HeroKind }) {
  const farbe = useFarbe();
  if (kind !== "produkte") return <Scene3D key={farbe} motif={kind} />;
  const colA = [SHOTS[0], SHOTS[2], SHOTS[4]];
  const colB = [SHOTS[1], SHOTS[3], SHOTS[5]];
  return (
    <div className="ew-wall" aria-hidden="true">
      <div className="ew-wall-plane">
        {[colA, colB].map((col, c) => (
          <div key={c} className="ew-wall-col">
            {[...col, ...col].map((s, i) => (
              <img key={i} src={s.src} alt="" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Start() {
  useTitle("Entwurf");
  const [params] = useSearchParams();
  const raw = params.get("hero");
  const hero: HeroKind = MOTIVE.includes(raw as HeroKind) ? (raw as HeroKind) : "fliessband";

  return (
    <Shell>
      <section className="ew-hero">
        <HeroVisual kind={hero} />
        <div className="ew-hero-shade" />
        <div className="ew-hero-body">
          <div className="ew-wrap ew-in" key={hero}>
            <p className="ew-mono ew-status" style={{ margin: 0 }}>
              <span className="ew-dot" />
              Software &amp; Automatisierung · Ulm
            </p>
            <h1 className="ew-h1">Bevor man aufstockt, braucht es ein Fundament.</h1>
            <div className="ew-hero-foot">
              <p className="ew-lede">
                Automatisierung für Büro und Produktion. Gebaut für euren Betrieb, nicht von der Stange.
              </p>
              <a href="#kontakt" className="ew-pill">
                Projekt besprechen
              </a>
            </div>
            <dl className="ew-hero-facts">
              {FAKTEN.map((f) => (
                <div key={f.l}>
                  <dt>{f.l}</dt>
                  <dd>{f.n}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <span className="ew-mono ew-scroll">Scrollen</span>
      </section>

      <section className="ew-light">
        <div className="ew-wrap ew-section">
          <p className="ew-mono ew-label-light" style={{ margin: 0 }}>
            Was wir tun
          </p>
          <Statement text={STATEMENT} />
          <div className="ew-sign">
            <span className="ew-sign-name">Eray Yesil</span>
            <span className="ew-mono ew-label-light">Gründer &amp; Geschäftsführer</span>
          </div>
        </div>
      </section>

      <section id="leistungen">
        <div className="ew-wrap ew-section">
          <p className="ew-mono ew-label-dark" style={{ margin: 0 }}>
            Eigene Entwicklung
          </p>
          <h2 className="ew-h2">Systeme, die wir selbst gebaut haben.</h2>
          <p className="ew-intro">
            Keine zugekaufte Standardsoftware. Diese Systeme haben wir für Betriebe entwickelt, und die meisten
            laufen dort jeden Tag.
          </p>
          <div className="ew-index ew-index-dark">
            <ol>
              {GEBAUT.map((g, i) => (
                <li key={g.title}>
                  <span className="ew-mono ew-label-dark">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{g.title}</h3>
                    <span className="ew-mono ew-built-status" data-live={g.live ? "" : undefined}>
                      <span className="ew-dot" />
                      {g.status}
                    </span>
                  </div>
                  <p>{g.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="ew-more">
            <Link to={to("/leistungen")} className="ew-arrow">
              Alle 13 Module
            </Link>
            <Link to={to("/check")} className="ew-arrow">
              Automatisierungs-Check
            </Link>
          </div>
        </div>
      </section>

      <section id="produktion" className="ew-light">
        <div className="ew-wrap ew-section ew-section-tight">
          <p className="ew-mono ew-label-light" style={{ margin: 0 }}>
            Produktion &amp; Anlagen
          </p>
          <h2 className="ew-h2">Bis an die Anlage.</h2>
          <p className="ew-intro ew-intro-light">
            Für produzierende Betriebe arbeiten wir mit einem Partner für Industrieautomation zusammen:
            Leitsysteme, Steuerung, Schaltschrankbau und die Anbindung an euer ERP.
          </p>
          <div className="ew-more">
            <Link to={to("/industrie")} className="ew-arrow">
              Industrie im Detail
            </Link>
          </div>
        </div>
        <Reel />
      </section>

      <Referenzen zahlen={false} />

      <section id="ueber">
        <div className="ew-wrap ew-section ew-split">
          <div>
            <p className="ew-mono ew-label-dark" style={{ margin: 0 }}>
              Über Fundament IT
            </p>
            <h2 className="ew-h2 ew-h2-s">Ein Ansprechpartner. Vom Büro bis an die Anlage.</h2>
          </div>
          <div className="ew-prose">
            <p>
              Fundament IT ist ein Software-Studio aus Ulm, gegründet von Eray Yesil. Der Antrieb dahinter: Zu
              viele Betriebe verlieren jede Woche Stunden an Arbeit, die niemand mehr von Hand machen müsste.
              Telefonnotizen, E-Mail-Chaos, Excel-Listen, abgetippte Belege.
            </p>
            <p>
              Statt fertiger Standardsoftware entstehen einzelne, passgenaue Module. Jedes löst ein konkretes
              Problem, und ihr kombiniert sie so, wie es zu eurem Betrieb passt.
            </p>
            <p>
              Für Produktionsbetriebe arbeiten wir mit einem Spezialisten für Industrieautomation zusammen, der
              über zehn Jahre Erfahrung mitbringt. Ansprechpartner bleibt immer Eray.
            </p>
          </div>
        </div>
      </section>

      <End />
    </Shell>
  );
}
