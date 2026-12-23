import { useRef } from "react";
import { featured, neighbors, nodeById, nodes, roles, smaller } from "../content";
import { store } from "../scene/store";
import Deck from "./Deck";
import { Links } from "./Project";

export const Labels = ({ selected, onSelect }) => {
  const near = selected ? new Set([selected, ...neighbors(selected)]) : null;
  return (
    <div className="labels">
      {nodes.map((n) => (
        <button
          key={n.id}
          type="button"
          ref={(el) => (el ? store.labels.set(n.id, el) : store.labels.delete(n.id))}
          className={`label is-${n.kind}${near ? (near.has(n.id) ? " near" : " far") : ""}`}
          style={{ "--c": n.color ?? "#dfe6ff", visibility: "hidden" }}
          aria-pressed={selected === n.id}
          onClick={() => onSelect(selected === n.id ? null : n.id)}
        >
          <span>{n.label}</span>
        </button>
      ))}
    </div>
  );
};

const describe = (id) => {
  const project = [...featured, ...smaller].find((p) => p.id === id);
  if (project) return { text: project.summary, href: `#${id}`, link: `Go to ${project.name}` };
  const role = roles.find((r) => r.id === id);
  if (role) return { text: `${role.title}, ${role.when}.`, href: "#experience", link: "Go to experience" };
  return { text: `Used in ${neighbors(id).map((n) => nodeById[n].label).join(", ")}.` };
};

const Graph = ({ selected, onSelect }) => {
  const last = useRef(null);

  const down = (e) => {
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0 };
    store.dragging = true;
    store.velocity = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const l = last.current;
    if (!l) return;
    const dx = e.clientX - l.x;
    const dy = e.clientY - l.y;
    store.yaw += dx * 0.006;
    store.pitch = Math.max(-0.7, Math.min(0.7, store.pitch + dy * 0.004));
    store.velocity = (dx * 0.006) / Math.max(0.008, (e.timeStamp - l.t) / 1000);
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: l.moved + Math.abs(dx) + Math.abs(dy) };
  };
  const up = () => {
    if (last.current && last.current.moved < 4) onSelect(null);
    last.current = null;
    store.dragging = false;
  };
  const keys = (e) => {
    if (e.key === "ArrowLeft") store.yaw -= 0.2;
    else if (e.key === "ArrowRight") store.yaw += 0.2;
    else if (e.key === "Escape") onSelect(null);
  };

  const info = selected && describe(selected);

  return (
    <section id="graph" aria-labelledby="graph-title">
      <div
        id="graph-stage"
        className="graph-stage"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
        tabIndex={0}
        role="group"
        aria-label="Graph of projects, roles and skills. Use the left and right arrow keys to turn it."
      >
        <h2 id="graph-title">How it all connects</h2>
        <div className="graph-info" aria-live="polite">
          {info ? (
            <>
              <h3>{nodeById[selected].label}</h3>
              <p>{info.text}</p>
              {info.href && (
                <a href={info.href} onPointerDown={(e) => e.stopPropagation()}>{info.link}</a>
              )}
            </>
          ) : (
            <p>Drag to turn the graph. Choose a name to see what it connects to.</p>
          )}
        </div>
      </div>

      <div className="smaller">
        <h2>Earlier projects</h2>
        {smaller.map((p) => (
          <article key={p.id} id={p.id} style={{ "--c": nodeById[p.id].color }}>
            <div>
              <h3>{p.name}</h3>
              <p>{p.summary}</p>
              <p className="built">{p.built}</p>
              <Links links={p.links} />
            </div>
            <Deck project={p} />
          </article>
        ))}
      </div>
    </section>
  );
};

export default Graph;
