import { nodeById } from "../content";
import Deck from "./Deck";

export const Links = ({ links }) =>
  links.length > 0 && (
    <ul className="links">
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
        </li>
      ))}
    </ul>
  );

const Project = ({ project: p }) => (
  <section id={p.id} className="project" aria-labelledby={`${p.id}-title`} style={{ "--c": nodeById[p.id].color }}>
    <div className="pitch">
      <h2 id={`${p.id}-title`}>{p.name}</h2>
      <p className={`status ${p.status === "Live" ? "live" : ""}`}>{p.status}</p>
      <p className="lead">{p.summary}</p>
      <Links links={p.links} />
    </div>
    <Deck project={p} />
    <div className="detail">
      <h3>{p.flowTitle}</h3>
      <ol className="flow">
        {p.flow.map((s) => (
          <li key={s.name}><b>{s.name}</b><span>{s.text}</span></li>
        ))}
      </ol>
      <h3>Under the hood</h3>
      <ul className="facts">
        {p.facts.map((f) => <li key={f}>{f}</li>)}
      </ul>
      <p className="built">Built with {p.built}.</p>
    </div>
  </section>
);

export default Project;
