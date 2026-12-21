import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, id, className, ...props }: TextareaProps) {
  const inputId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-xs font-medium uppercase tracking-[0.12em] text-warm-grey">
          {label}
        </label>
      ) : null}
      <textarea
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(
          "min-h-28 w-full rounded-sm border bg-surface px-4 py-3 text-sm text-espresso placeholder:text-warm-grey/70",
          "transition-colors focus:border-sand focus:outline-none",
          error ? "border-red-800/60" : "border-border",
          className,
        )}
        {...props}
      />
      {error ? (
        <p role="alert" className="text-xs text-red-800">
          {error}
        </p>
      ) : null}
    </div>
  );
}
