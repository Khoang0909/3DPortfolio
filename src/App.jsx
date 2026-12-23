import { Component, lazy, Suspense, useEffect, useState } from "react";
import { about, featured, profile, roles } from "./content";
import { store } from "./scene/store";
import Contact from "./sections/Contact";
import Graph, { Labels } from "./sections/Graph";
import Project from "./sections/Project";

const Scene = lazy(() => import("./scene/Scene"));

// The page must stay readable if 3D is missing or breaks
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const hasWebGL = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

const useReducedMotion = () => {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const update = () => setReduced(m.matches);
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);
  return reduced;
};

const App = () => {
  const [selected, setSelected] = useState(null);
  const [webgl] = useState(hasWebGL);
  const still = useReducedMotion();

  useEffect(() => {
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      store.pointer = [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1];
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <>
      <a className="skip" href="#work">Skip to projects</a>
      {webgl && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Scene selected={selected} still={still} />
          </Suspense>
        </SceneBoundary>
      )}

      <header className="nav">
        <a href="#top">Kenneth Hoang</a>
        <nav aria-label="Main">
          <a href="#work">Projects</a>
          <a href="#graph">Graph</a>
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section id="top" className="hero">
          <h1>Kenneth<br />Hoang</h1>
          <p>
            Computer science at the University of Georgia, graduating May 2027. I build AI tools and web apps, and
            I&apos;m writing a matching engine in C++.
          </p>
          <ul className="links">
            <li><a href="#work">See projects</a></li>
            <li><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          </ul>
        </section>

        <section id="work" className="intro" aria-labelledby="work-title">
          <div className="column">
            <h2 id="work-title">What’s on my mind</h2>
            <p className="lead">
              Each cluster is something I&apos;ve built, wired to the skills it uses. Keep scrolling to fly into three
              of them.
            </p>
          </div>
        </section>

        {featured.map((p) => <Project key={p.id} project={p} />)}

        <Graph selected={selected} onSelect={setSelected} />

        <section id="about" aria-labelledby="about-title">
          <div className="column">
            <h2 id="about-title">{about.title}</h2>
            <p className="lead">{about.lead}</p>
            <ul className="facts">
              {about.points.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
          {!webgl && <img src="/kenneth.webp" alt="Kenneth Hoang" width="640" height="640" loading="lazy" />}
        </section>

        <section id="experience" aria-labelledby="experience-title">
          <div className="timeline">
            <h2 id="experience-title">Experience</h2>
            <ol>
              {roles.map((r) => (
                <li key={r.id}>
                  <h3>{r.org}</h3>
                  <p className="role">{r.title}</p>
                  <p className="when">{r.when}</p>
                  <p>{r.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Contact />
      </main>

      {webgl && <Labels selected={selected} onSelect={setSelected} />}
    </>
  );
};

export default App;
