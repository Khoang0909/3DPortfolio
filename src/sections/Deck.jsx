import { useEffect, useRef, useState } from "react";

// Each project's screen, redrawn in the site's own style and pulled apart into
// layers. Words and numbers match the real screens; the button shows those.

const Layer = ({ z, className = "", style, children }) => (
  <div className={`layer ${className}`} style={{ "--z": z, ...style }}>{children}</div>
);

// Counts up while the deck is on screen, which is what drives its animation
const useBeat = (live, ms) => {
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => setBeat((b) => b + 1), ms);
    return () => clearInterval(timer);
  }, [live, ms]);
  return beat;
};

const question = "What is a hash table?";
const answer = "It stores each value under a key, so finding one stays fast even when the table is huge.";
const wave = Array.from({ length: 23 }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 1.9) * Math.sin((i + 1) * 0.131)));

// Plays one spoken question from start to finish, then starts again
const StudyBuddy = ({ live }) => {
  const t = (useBeat(live, 70) * 0.07) % 15;
  const state = t < 2 ? "" : t < 4.6 ? "recording" : t < 6.2 ? "processing" : "answered";
  return (
    <>
      <Layer z={0} className="base" />
      <Layer z={0.9} className="sb-bar"><b>AI Study Buddy</b><span>Studying: Data structures</span></Layer>
      <Layer z={1.5} className="sb-tabs"><span>Chat</span><span className="on">Voice</span><span>Quiz</span><span>Progress</span></Layer>
      <Layer z={2.6} className={`sb-voice ${state}`}>
        <b>Voice Mode</b>
        <div className="sb-wave">{wave.map((h, i) => <i key={i} style={{ "--i": i, "--h": h }} />)}</div>
        <span className="sb-record">{state === "recording" ? "Stop Recording" : "Start Recording"}</span>
        <span className="sb-state">{state === "recording" ? "Recording..." : state === "processing" ? "Processing your voice..." : ""}</span>
      </Layer>
      {state === "answered" ? (
        <Layer z={1.7} className="sb-talk">
          <b>You said:</b><span>{question}</span>
          <b>AI Buddy responded:</b><span>{answer.slice(0, Math.max(1, Math.floor((t - 6.4) * 26)))}</span>
        </Layer>
      ) : (
        <Layer z={0.6} className="sb-steps">
          <span>Speak your question clearly</span>
          <span>AI Buddy will transcribe, respond, and speak back to you!</span>
        </Layer>
      )}
    </>
  );
};

const opening = {
  price: 62,
  move: "",
  hit: -1,
  book: [12, 45, 22, 24, 34, 30, 44, 38, 70, 78, 80, 84, 58, 20, 24, 32, 62, 38],
  trades: [{ id: 0, yes: true, size: 20, at: 62 }],
};

// One moment of a made-up market: the price drifts, orders come and go, and
// a trade eats into the book on one side
const trade = (m) => {
  const pull = (62 - m.price) * 0.06;
  const step = Math.random() < 0.35 ? 0 : Math.random() < 0.5 + pull ? 1 : -1;
  const price = Math.max(52, Math.min(72, m.price + step));
  const yes = step === 0 ? Math.random() < 0.5 : step > 0;
  const hit = yes ? 9 + Math.floor(Math.random() * 3) : 8 - Math.floor(Math.random() * 3);
  const book = m.book.map((h, i) => {
    const rest = 30 + 45 * Math.exp(-(((i - 8.5) / 5) ** 2));
    const next = h + (rest - h) * 0.12 + (Math.random() - 0.5) * 34 - (i === hit ? 30 : 0);
    return Math.max(8, Math.min(100, next));
  });
  const last = { id: m.trades[0].id + 1, yes, size: 5 * Math.ceil(Math.random() * 8), at: yes ? price : 100 - price };
  return { price, move: step > 0 ? "up" : step < 0 ? "down" : "", hit, book, trades: [last, ...m.trades].slice(0, 3) };
};

const Cleatbook = ({ live }) => {
  const [m, setMarket] = useState(opening);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => setMarket(trade), 620);
    return () => clearInterval(timer);
  }, [live]);
  const split = m.price * 0.64;
  const flip = m.move === "up" ? "down" : m.move && "up";
  return (
    <>
      <Layer z={0} className="base" />
      <Layer z={0.5} className="cb-title">Will the Eagles beat the Cowboys?</Layer>
      <Layer z={1} className="cb-yes" style={{ width: `${split}%` }}><b>Eagles</b><span key={m.price} className={m.move}>{m.price}</span></Layer>
      <Layer z={0.7} className="cb-no" style={{ left: `${4 + split}%`, width: `${64 - split}%` }}><b>Cowboys</b><span key={m.price} className={flip}>{100 - m.price}</span></Layer>
      <Layer z={2.1} className="cb-book">
        {m.book.map((h, i) => <i key={i} className={`${i < 9 ? "bid" : "ask"}${i === m.hit ? " hit" : ""}`} style={{ height: `${h}%` }} />)}
      </Layer>
      <Layer z={1.9} className="cb-ticket">
        <div className="pick"><b>Yes</b><b>{m.price + 1}</b></div>
        <div><b>No</b><b>{101 - m.price}</b></div>
        <p><span>You pay</span><b>{((m.price + 1) * 20).toLocaleString("en-US")}</b></p>
        <p><span>If you&apos;re right</span><b>2,000</b></p>
        <strong>Buy 20 Yes</strong>
      </Layer>
      <Layer z={1.2} className="cb-tape">
        {m.trades.map((t) => <span key={t.id} className={t.yes ? "" : "no"}><b>{t.size} {t.yes ? "Yes" : "No"}</b><em>at {t.at}</em></span>)}
      </Layer>
    </>
  );
};

const jobs = [
  ["Software Engineering Intern", "Peach State Technologies", "$18-22/hr", "Internship"],
  ["UX Design Co-op", "Classic City Design Studio", "$20-25/hr", "Co-op"],
  ["Data Analyst", "University of Georgia", "$16-18/hr", "Part-time"],
];
const searches = ["software", "design", "analyst"];

// Types a search, picks out the match, clears it and moves to the next
const JobTracker = ({ live }) => {
  const t = useBeat(live, 110) % 90;
  const word = searches[Math.floor(t / 30)];
  const k = t % 30;
  const typed = word.slice(0, k < 6 ? 0 : k - 5);
  const done = typed === word && k < 28;
  return (
    <>
      <Layer z={0} className="base" />
      <Layer z={0.6} className="jt-bar"><b>UGA Job Tracker</b><span>Jobs</span></Layer>
      <Layer z={0.35} className="jt-title">Browse Jobs &amp; Opportunities</Layer>
      <Layer z={1.3} className="jt-search"><span>{typed ? <>{typed}<i /></> : "Search by title, company, or keyword..."}</span><b>Search</b></Layer>
      {jobs.map(([title, org, pay, type], i) => (
        <Layer key={title} z={2.9 - i * 0.6} className={`jt-job n${i}${done ? (title.toLowerCase().includes(word) ? " found" : " miss") : ""}`}>
          <b>{title}</b><em>{type}</em><span>{org}, Athens, GA</span><span className="pay">{pay}</span>
        </Layer>
      ))}
    </>
  );
};

const Drive = () => (
  <>
    <Layer z={0} className="base" />
    <Layer z={0.7} className="dr-side">{["My Drive", "Computers", "Shared with me", "Recent", "Starred", "Bin"].map((t) => <span key={t}>{t}</span>)}</Layer>
    <Layer z={0.4} className="dr-search">Search in Drive</Layer>
    <Layer z={1} className="dr-file">photo.jpg</Layer>
    <Layer z={2.4} className="dr-upload"><b>Select files you want to upload!</b><span>Choose File</span><strong>Upload</strong></Layer>
  </>
);

const Notes = () => (
  <>
    <Layer z={0.4} className="nt-wave">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ "--i": i, "--h": 0.12 + 0.88 * Math.abs(Math.sin(i * 2.3) * Math.cos((i - 12) * 0.09)) }} />)}</Layer>
    <Layer z={2} className="nt-lines">{[48, 92, 84, 96, 60, 88, 72].map((w, i) => <i key={i} style={{ "--i": i, "--w": w }} />)}</Layer>
  </>
);

const drawings = { "study-buddy": StudyBuddy, cleatbook: Cleatbook, "job-tracker": JobTracker, "drive-clone": Drive, "notes-app": Notes };

// Opens the layers as a deck comes into view and turns it as you scroll past
const useTurn = (ref) => {
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scope = el.closest("section, article");
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const r = scope.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      el.style.setProperty("--t", t.toFixed(4));
      // Wide open on arrival, settling into place
      const arrive = Math.max(0, Math.min(1, (vh - r.top) / (vh * 1.15)));
      el.style.setProperty("--open", (0.75 + 1.9 * (1 - arrive) ** 2).toFixed(4));
    };
    const ask = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [ref]);
};

// True while the deck is on screen and motion is welcome
const useLive = (ref) => {
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.15 });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [ref]);
  return live;
};

const Deck = ({ project: p }) => {
  const ref = useRef();
  const [real, setReal] = useState(false);
  useTurn(ref);
  const live = useLive(ref) && !real;
  const Drawing = drawings[p.id];
  return (
    <figure className={`deck-wrap is-${p.id}${real ? " real" : ""}${live ? " live" : ""}`} ref={ref}>
      <div className="deck-view" role="img" aria-label={p.alt}>
        <div className="deck" aria-hidden="true">
          <Drawing live={live} />
          {p.image && ["tl", "tr", "bl", "br"].map((c) => <i key={c} className={`rod ${c}`} />)}
          {p.image && <img src={p.image} alt="" width={p.size[0]} height={p.size[1]} loading="lazy" decoding="async" />}
        </div>
      </div>
      {p.note && <p className="note">{p.note}</p>}
      {p.image && (
        <button type="button" className="flip" aria-pressed={real} onClick={() => setReal(!real)}>
          {real ? "Show the drawing" : `Show the ${p.screen ?? "real screen"}`}
        </button>
      )}
    </figure>
  );
};

export default Deck;
