"use client";

import { X } from "lucide-react";
import {
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useState,
} from "react";

type FieldWrapperProps = {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
}: FieldWrapperProps) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-ink mb-1.5"
      >
        {label}
        {required ? <span className="text-emergency ml-1">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs text-emergency">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-subtle">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  required,
  hint,
  error,
  id,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
}) {
  const fieldId =
    id ?? (typeof props.name === "string" ? `f-${props.name}` : undefined);
  return (
    <Field
      label={label}
      htmlFor={fieldId}
      required={required}
      hint={hint}
      error={error}
    >
      <input
        id={fieldId}
        required={required}
        {...props}
        className={
          className ??
          "w-full min-h-[44px] px-3 rounded-lg bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
        }
      />
    </Field>
  );
}

export function TextareaField({
  label,
  required,
  hint,
  error,
  id,
  rows = 3,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
}) {
  const fieldId =
    id ?? (typeof props.name === "string" ? `f-${props.name}` : undefined);
  return (
    <Field
      label={label}
      htmlFor={fieldId}
      required={required}
      hint={hint}
      error={error}
    >
      <textarea
        id={fieldId}
        rows={rows}
        required={required}
        {...props}
        className={
          className ??
          "w-full px-3 py-2 rounded-lg bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors resize-y"
        }
      />
    </Field>
  );
}

export function SelectField({
  label,
  required,
  hint,
  error,
  id,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
}) {
  const fieldId =
    id ?? (typeof props.name === "string" ? `f-${props.name}` : undefined);
  return (
    <Field
      label={label}
      htmlFor={fieldId}
      required={required}
      hint={hint}
      error={error}
    >
      <select
        id={fieldId}
        required={required}
        {...props}
        className={
          className ??
          "w-full min-h-[44px] px-3 rounded-lg bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
        }
      >
        {children}
      </select>
    </Field>
  );
}

type TagInputProps = {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
};

export function TagInput({
  label,
  values,
  onChange,
  placeholder = "লিখে Enter চাপুন",
  hint,
  required,
}: TagInputProps) {
  const [input, setInput] = useState("");

  function addTag(raw: string) {
    const v = raw.trim();
    if (!v) return;
    if (values.includes(v)) return;
    onChange([...values, v]);
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
      setInput("");
    } else if (e.key === "Backspace" && !input && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  }

  return (
    <Field label={label} required={required} hint={hint}>
      <div className="flex flex-wrap gap-2 p-2 min-h-[44px] rounded-lg bg-surface border border-border focus-within:ring-2 focus-within:ring-primary focus-within:border-primary">
        {values.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 text-sm bg-primary-50 text-primary px-2 py-1 rounded-md"
          >
            {v}
            <button
              type="button"
              onClick={() => onChange(values.filter((x) => x !== v))}
              aria-label={`${v} সরান`}
              className="hover:text-primary-dark"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setInput(e.target.value)
          }
          onKeyDown={onKey}
          onBlur={() => {
            if (input.trim()) {
              addTag(input);
              setInput("");
            }
          }}
          placeholder={values.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[8rem] bg-transparent text-sm focus:outline-none"
        />
      </div>
    </Field>
  );
}

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-surface border border-border rounded-2xl p-5 md:p-6">
      <header className="mb-4">
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-sm text-ink-muted">{description}</p>
        ) : null}
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
    </section>
  );
}

export function FormActions({
  busy,
  submitLabel = "সংরক্ষণ করুন",
  cancelHref,
  extra,
}: {
  busy?: boolean;
  submitLabel?: string;
  cancelHref: string;
  extra?: ReactNode;
}) {
  return (
    <div className="sticky bottom-0 bg-gradient-to-t from-neutral-50 via-neutral-50/95 to-transparent px-4 py-4 -mx-4 md:-mx-8 border-t border-border/60 flex items-center justify-end gap-2">
      {extra}
      <a
        href={cancelHref}
        className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl border border-border text-ink-muted hover:bg-neutral-100"
      >
        বাতিল
      </a>
      <button
        type="submit"
        disabled={busy}
        className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-primary text-white font-semibold hover:bg-primary-light disabled:opacity-60"
      >
        {busy ? "সংরক্ষণ করা হচ্ছে..." : submitLabel}
      </button>
    </div>
  );
}

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9ঀ-৿\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}
