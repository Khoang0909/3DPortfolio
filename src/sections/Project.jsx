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

export const Shot = ({ project: p }) => (
  <img className="shot" src={p.image} alt={p.alt} width={p.size[0]} height={p.size[1]} loading="lazy" decoding="async" />
);

const Project = ({ project: p }) => (
  <section id={p.id} className="project" aria-labelledby={`${p.id}-title`}>
    <div className="column">
      <h2 id={`${p.id}-title`}>{p.name}</h2>
      <p className={`status ${p.status === "Live" ? "live" : ""}`}>{p.status}</p>
      <p className="lead">{p.summary}</p>
      <Links links={p.links} />
      <Shot project={p} />
      <ul className="facts">
        {p.facts.map((f) => <li key={f}>{f}</li>)}
      </ul>
      <p className="built">Built with {p.built}.</p>
    </div>
  </section>
);

export default Project;
