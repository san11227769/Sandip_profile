"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { PortfolioSiteCopy } from "@/lib/portfolio-defaults";

type ContactField = "name" | "email" | "service" | "budget" | "overview";
type ContactValues = Record<ContactField, string>;
type ContactFieldErrors = Partial<Record<ContactField, string>>;

export function ContactForm({ copy }: { copy: PortfolioSiteCopy }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [validationAttempted, setValidationAttempted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [values, setValues] = useState<ContactValues>({
    name: "",
    email: "",
    service: "",
    budget: "",
    overview: "",
  });
  const serviceOptions = copy.contactServiceOptions.split(/\r?\n/).map((option) => option.trim()).filter(Boolean);
  const budgetOptions = copy.contactBudgetOptions.split(/\r?\n/).map((option) => option.trim()).filter(Boolean);

  function validateField(field: ContactField, value: string) {
    const trimmed = value.trim();
    if (field === "name") {
      if (!trimmed) return "Please enter your name.";
      if (trimmed.length > 120) return "Name must be 120 characters or fewer.";
    }
    if (field === "email") {
      if (!trimmed) return "Please enter your email address.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return "Please enter a valid email address, such as name@example.com.";
      }
      if (trimmed.length > 254) return "Email must be 254 characters or fewer.";
    }
    if (field === "service") {
      if (!trimmed) return "Please select a project type.";
      if (!serviceOptions.includes(trimmed)) return "Please select a valid project type.";
    }
    if (field === "budget" && trimmed && !budgetOptions.includes(trimmed)) {
      return "Please select a valid budget range.";
    }
    if (field === "overview") {
      if (!trimmed) return "Please describe your project.";
      if (trimmed.length > 5000) return "Project overview must be 5,000 characters or fewer.";
    }
    return "";
  }

  function updateField(field: ContactField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (validationAttempted || fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: validateField(field, value) }));
    }
    setError("");
  }

  function validateForm() {
    const nextErrors: ContactFieldErrors = {};
    for (const field of ["name", "email", "service", "budget", "overview"] as const) {
      const message = validateField(field, values[field]);
      if (message) nextErrors[field] = message;
    }
    setValidationAttempted(true);
    setFieldErrors(nextErrors);
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateForm();
    const firstInvalidField = (["name", "email", "service", "budget", "overview"] as const)
      .find((field) => errors[field]);
    if (firstInvalidField) {
      document.getElementById(`contact-${firstInvalidField}`)?.focus();
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      let result: { error?: string; message?: string };
      try {
        result = await response.json() as typeof result;
      } catch {
        throw new Error("The server returned an invalid response. Please try again.");
      }
      if (!response.ok) {
        throw new Error(result.error ?? "We could not submit your form. Please try again.");
      }
      setSubmitted(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We could not submit your form. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="form-heading">
        <div>
          <span className="eyebrow">{copy.contactFormEyebrow}</span>
          <h3>{copy.contactFormTitle}</h3>
        </div>
        <span className="response-note"><span className="status-dot" /> {copy.contactResponseNote}</span>
      </div>
      {submitted ? (
        <div className="form-success" role="status">
          <CheckCircle2 size={24} aria-hidden="true" />
          <div>
            <strong>{copy.contactSuccessTitle}</strong>
            <p>{copy.contactSuccessBeforeEmail}</p>
          </div>
          <button type="button" className="text-link" onClick={() => setSubmitted(false)}>
            Back
          </button>
        </div>
      ) : (
        <>
          {error && <p className="contact-form-error" role="alert">{error}</p>}
          <div className="form-row">
            <label>
              <span className="contact-label-required">{copy.contactNameLabel} <span>*</span></span>
              <input
                id="contact-name"
                name="name"
                autoComplete="name"
                placeholder={copy.contactNamePlaceholder}
                value={values.name}
                maxLength={120}
                onChange={(event) => updateField("name", event.target.value)}
                onBlur={() => setFieldErrors((current) => ({ ...current, name: validateField("name", values.name) }))}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
              />
              {fieldErrors.name && <span className="contact-field-error" id="contact-name-error">{fieldErrors.name}</span>}
            </label>
            <label>
              <span className="contact-label-required">{copy.contactEmailLabel} <span>*</span></span>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={copy.contactEmailPlaceholder}
                value={values.email}
                maxLength={254}
                onChange={(event) => updateField("email", event.target.value)}
                onBlur={() => setFieldErrors((current) => ({ ...current, email: validateField("email", values.email) }))}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
              />
              {fieldErrors.email && <span className="contact-field-error" id="contact-email-error">{fieldErrors.email}</span>}
            </label>
          </div>
          <div className="form-row">
            <label>
              <span className="contact-label-required">{copy.contactServiceLabel} <span>*</span></span>
              <select
                id="contact-service"
                name="service"
                value={values.service}
                onChange={(event) => updateField("service", event.target.value)}
                onBlur={() => setFieldErrors((current) => ({ ...current, service: validateField("service", values.service) }))}
                aria-invalid={Boolean(fieldErrors.service)}
                aria-describedby={fieldErrors.service ? "contact-service-error" : undefined}
              >
                <option value="" disabled>{copy.contactServicePlaceholder}</option>
                {serviceOptions.map((option) => <option value={option} key={option}>{option}</option>)}
              </select>
              {fieldErrors.service && <span className="contact-field-error" id="contact-service-error">{fieldErrors.service}</span>}
            </label>
            <label>
              {copy.contactBudgetLabel}
              <select
                id="contact-budget"
                name="budget"
                value={values.budget}
                onChange={(event) => updateField("budget", event.target.value)}
                onBlur={() => setFieldErrors((current) => ({ ...current, budget: validateField("budget", values.budget) }))}
                aria-invalid={Boolean(fieldErrors.budget)}
                aria-describedby={fieldErrors.budget ? "contact-budget-error" : undefined}
              >
                <option value="" disabled>{copy.contactBudgetPlaceholder}</option>
                {budgetOptions.map((option) => <option value={option} key={option}>{option}</option>)}
              </select>
              {fieldErrors.budget && <span className="contact-field-error" id="contact-budget-error">{fieldErrors.budget}</span>}
            </label>
          </div>
          <label>
            <span className="contact-label-required">{copy.contactOverviewLabel} <span>*</span></span>
            <textarea
              id="contact-overview"
              name="overview"
              rows={4}
              placeholder={copy.contactOverviewPlaceholder}
              value={values.overview}
              maxLength={5000}
              onChange={(event) => updateField("overview", event.target.value)}
              onBlur={() => setFieldErrors((current) => ({ ...current, overview: validateField("overview", values.overview) }))}
              aria-invalid={Boolean(fieldErrors.overview)}
              aria-describedby={fieldErrors.overview ? "contact-overview-error" : undefined}
            />
            {fieldErrors.overview && <span className="contact-field-error" id="contact-overview-error">{fieldErrors.overview}</span>}
          </label>
          <button
            type="submit"
            className="button button-primary form-submit"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? "Submitting…" : copy.contactSubmitLabel} <ArrowUpRight size={17} aria-hidden="true" />
          </button>
          <p className="form-note">
            {copy.contactFormDisclaimer}
          </p>
        </>
      )}
    </form>
  );
}
