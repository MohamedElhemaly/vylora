import * as React from "react";
import { cn } from "@/lib/format";

interface FieldWrapperProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FieldShell({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: FieldWrapperProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="text-[13px] font-medium text-[var(--ink-2)] flex items-center gap-1"
      >
        <span>{label}</span>
        {required && <span className="text-[var(--gold)]" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[12px] text-[var(--muted)]">{hint}</p>
      )}
      {error && (
        <p className="text-[12px] text-[#7E3124]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const controlBase =
  "w-full min-h-[44px] px-3.5 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 transition-colors focus:border-[var(--gold)] focus-visible:outline-2 focus-visible:outline-[var(--gold)] focus-visible:outline-offset-2 disabled:opacity-60 disabled:bg-[var(--cream-3)]";

export function Field({
  label,
  error,
  hint,
  required,
  id,
  className,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "required"> & {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <FieldShell
      label={label}
      htmlFor={id}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <input
        id={id}
        required={required}
        aria-invalid={!!error}
        className={cn(controlBase, error && "border-[#7E3124]")}
        {...props}
      />
    </FieldShell>
  );
}

export function Select({
  label,
  error,
  hint,
  required,
  id,
  children,
  className,
  ...props
}: Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "required"> & {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <FieldShell
      label={label}
      htmlFor={id}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <select
        id={id}
        required={required}
        aria-invalid={!!error}
        className={cn(controlBase, error && "border-[#7E3124]")}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}

export function Textarea({
  label,
  error,
  hint,
  required,
  id,
  className,
  ...props
}: Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "required"> & {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <FieldShell
      label={label}
      htmlFor={id}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <textarea
        id={id}
        required={required}
        aria-invalid={!!error}
        rows={props.rows || 3}
        className={cn(controlBase, "py-2.5", error && "border-[#7E3124]")}
        {...props}
      />
    </FieldShell>
  );
}

export function Checkbox({
  label,
  error,
  id,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: React.ReactNode;
  error?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label
        htmlFor={id}
        className="flex items-start gap-2.5 cursor-pointer text-[13.5px] text-[var(--ink-2)] min-h-[36px]"
      >
        <input
          id={id}
          type="checkbox"
          className="mt-1 h-4 w-4 accent-[#A97F32] rounded-[2px] border border-[var(--line)] shrink-0"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p className="text-[12px] text-[#7E3124]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
