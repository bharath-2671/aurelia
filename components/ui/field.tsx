"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/cn";

const fieldBase =
  "w-full rounded-glass border border-white/15 bg-white/5 px-4 py-3 " +
  "text-body text-moon placeholder:text-moon-faint backdrop-blur " +
  "transition-all duration-300 focus:border-aurora/60 focus:bg-white/10 " +
  "focus:outline-none focus-visible:outline-aurora";

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, id, className, ...props }, ref) => (
    <div className="space-y-2">
      {label && (
        <label htmlFor={id} className="block text-caption font-medium text-moon-muted">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={cn(fieldBase, "min-h-[120px] resize-y leading-relaxed", className)}
        {...props}
      />
    </div>
  )
);
Textarea.displayName = "Textarea";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, id, className, children, ...props }, ref) => (
    <div className="space-y-2">
      {label && (
        <label htmlFor={id} className="block text-caption font-medium text-moon-muted">
          {label}
        </label>
      )}
      <select ref={ref} id={id} className={cn(fieldBase, className)} {...props}>
        {children}
      </select>
    </div>
  )
);
Select.displayName = "Select";
