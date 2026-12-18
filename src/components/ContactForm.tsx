"use client";

import { useState } from "react";

type FormState = "idle" | "loading" | "success" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<FormState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message"),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setErrorMessage(
          data?.error ?? "Something went wrong. Please try again."
        );
        setStatus("error");
        return;
      }

      form.reset();
      setStatus("success");
    } catch {
      setErrorMessage("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <form className="mt-8 grid gap-5" onSubmit={handleSubmit}>
      <div>
        <label className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-strong">
          Name
        </label>
        <input
          type="text"
          name="name"
          required
          className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-foreground outline-none transition focus:border-[var(--accent)] focus:shadow-[0_0_0_4px_var(--ring)]"
          placeholder="Your name"
        />
      </div>
      <div>
        <label className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-strong">
          Email
        </label>
        <input
          type="email"
          name="email"
          required
          className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-foreground outline-none transition focus:border-[var(--accent)] focus:shadow-[0_0_0_4px_var(--ring)]"
          placeholder="you@email.com"
        />
      </div>
      <div>
        <label className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-strong">
          Message
        </label>
        <textarea
          name="message"
          rows={5}
          required
          className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-foreground outline-none transition focus:border-[var(--accent)] focus:shadow-[0_0_0_4px_var(--ring)]"
          placeholder="Share a short note about the role or project."
        />
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[var(--on-accent)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "loading" ? "Sending..." : "Send Message"}
      </button>
      {status === "success" ? (
        <p className="text-sm text-[var(--accent)]">
          Thanks! Your message has been sent.
        </p>
      ) : null}
      {status === "error" ? (
        <p className="text-sm text-rose-500" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
