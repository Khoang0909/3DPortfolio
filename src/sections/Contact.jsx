import { useState } from "react";
import emailjs from "@emailjs/browser";
import { profile } from "../content";

const { VITE_SERVICE_ID, VITE_TEMPLATE_ID, VITE_PUBLIC_KEY } = import.meta.env;

const Contact = () => {
  const [state, setState] = useState("idle");

  const send = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    try {
      await emailjs.sendForm(VITE_SERVICE_ID, VITE_TEMPLATE_ID, form, { publicKey: VITE_PUBLIC_KEY });
      form.reset();
      setState("sent");
    } catch (error) {
      console.error(error);
      setState("failed");
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-title">
      <div className="column">
        <h2 id="contact-title">Get in touch</h2>
        <p className="lead">
          I&apos;m looking for new grad software engineering roles for 2027.
        </p>
        <form onSubmit={send}>
          <label htmlFor="c-name">Name</label>
          <input id="c-name" name="user_username" autoComplete="name" required />
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="user_email" type="email" autoComplete="email" required />
          <label htmlFor="c-message">Message</label>
          <textarea id="c-message" name="user_message" rows={5} required />
          <button type="submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending" : "Send message"}
          </button>
          <p role="status" className={state === "failed" ? "failed" : ""}>
            {state === "sent" && "Message sent. I'll reply by email."}
            {state === "failed" && (
              <>The message didn&apos;t send. Try again, or <a href={profile.linkedin}>message me on LinkedIn</a>.</>
            )}
          </p>
        </form>
        <ul className="links">
          <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </div>
    </section>
  );
};

export default Contact;
