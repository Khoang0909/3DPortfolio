import { useEffect, useRef, useState } from "react";

// Each project's screen, redrawn in the site's own style and pulled apart into
// layers. Words and numbers match the real screens; the button shows those.

const Layer = ({ z, className = "", children }) => (
  <div className={`layer ${className}`} style={{ "--z": z }}>{children}</div>
);

const StudyBuddy = () => (
  <>
    <Layer z={0} className="base" />
    <Layer z={0.9} className="sb-bar"><b>AI Study Buddy</b><span>Studying: Data structures</span></Layer>
    <Layer z={1.5} className="sb-tabs"><span>Chat</span><span className="on">Voice</span><span>Quiz</span><span>Progress</span></Layer>
    <Layer z={2.6} className="sb-voice">
      <b>Voice Mode</b>
      <div className="sb-wave">{Array.from({ length: 23 }, (_, i) => <i key={i} style={{ "--i": i, "--h": 0.25 + 0.75 * Math.abs(Math.sin(i * 1.9) * Math.sin((i + 1) * 0.131)) }} />)}</div>
      <span className="sb-record">Start Recording</span>
    </Layer>
    <Layer z={0.6} className="sb-steps">
      <span>Speak your question clearly</span>
      <span>AI Buddy will transcribe, respond, and speak back to you!</span>
    </Layer>
  </>
);

const book = [12, 45, 22, 24, 34, 30, 44, 38, 70, 78, 80, 84, 58, 20, 24, 32, 62, 38];
const Cleatbook = () => (
  <>
    <Layer z={0} className="base" />
    <Layer z={0.5} className="cb-title">Will the Eagles beat the Cowboys?</Layer>
    <Layer z={1} className="cb-yes"><b>Eagles</b><span>62</span></Layer>
    <Layer z={0.7} className="cb-no"><b>Cowboys</b><span>38</span></Layer>
    <Layer z={2.1} className="cb-book">{book.map((h, i) => <i key={i} className={i < 9 ? "bid" : "ask"} style={{ height: `${h}%` }} />)}</Layer>
    <Layer z={1.9} className="cb-ticket">
      <div className="pick"><b>Yes</b><b>63</b></div>
      <div><b>No</b><b>39</b></div>
      <p><span>You pay</span><b>1,260</b></p>
      <p><span>If you&apos;re right</span><b>2,000</b></p>
      <strong>Buy 20 Yes</strong>
    </Layer>
  </>
);

const jobs = [
  ["Software Engineering Intern", "Peach State Technologies", "$18-22/hr", "Internship"],
  ["UX Design Co-op", "Classic City Design Studio", "$20-25/hr", "Co-op"],
  ["Data Analyst", "University of Georgia", "$16-18/hr", "Part-time"],
];
const JobTracker = () => (
  <>
    <Layer z={0} className="base" />
    <Layer z={0.6} className="jt-bar"><b>UGA Job Tracker</b><span>Jobs</span></Layer>
    <Layer z={0.35} className="jt-title">Browse Jobs &amp; Opportunities</Layer>
    <Layer z={1.3} className="jt-search"><span>Search by title, company, or keyword...</span><b>Search</b></Layer>
    {jobs.map(([title, org, pay, type], i) => (
      <Layer key={title} z={2.9 - i * 0.6} className={`jt-job n${i}`}>
        <b>{title}</b><em>{type}</em><span>{org}, Athens, GA</span><span className="pay">{pay}</span>
      </Layer>
    ))}
  </>
);

const Drive = () => (
  <>
    <Layer z={0} className="base" />
    <Layer z={0.7} className="dr-side">{["My Drive", "Computers", "Shared with me", "Recent", "Starred", "Bin"].map((t) => <span key={t}>{t}</span>)}</Layer>
    <Layer z={0.4} className="dr-search">Search in Drive</Layer>
    <Layer z={2.4} className="dr-upload"><b>Select files you want to upload!</b><span>Choose File</span><strong>Upload</strong></Layer>
  </>
);

const Notes = () => (
  <>
    <Layer z={0.4} className="nt-wave">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ "--h": 0.12 + 0.88 * Math.abs(Math.sin(i * 2.3) * Math.cos((i - 12) * 0.09)) }} />)}</Layer>
    <Layer z={2} className="nt-lines">{[48, 92, 84, 96, 60, 88, 72].map((w, i) => <i key={i} style={{ "--w": w }} />)}</Layer>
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

const Deck = ({ project: p }) => {
  const ref = useRef();
  const [real, setReal] = useState(false);
  useTurn(ref);
  const Drawing = drawings[p.id];
  return (
    <figure className={`deck-wrap is-${p.id}${real ? " real" : ""}`} ref={ref}>
      <div className="deck-view" role="img" aria-label={p.alt}>
        <div className="deck" aria-hidden="true">
          <Drawing />
          {p.image && ["tl", "tr", "bl", "br"].map((c) => <i key={c} className={`rod ${c}`} />)}
          {p.image && <img src={p.image} alt="" width={p.size[0]} height={p.size[1]} loading="lazy" decoding="async" />}
        </div>
      </div>
      {p.image && (
        <button type="button" className="flip" aria-pressed={real} onClick={() => setReal(!real)}>
          {real ? "Show the drawing" : `Show the ${p.screen ?? "real screen"}`}
        </button>
      )}
    </figure>
  );
};

export default Deck;
