"use client";

import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const inputBase =
  "w-full rounded-glass border border-white/15 bg-white/5 px-4 py-3 " +
  "text-body text-moon placeholder:text-moon-faint " +
  "backdrop-blur transition-all duration-300 " +
  "focus:border-aurora/60 focus:bg-white/10 focus:outline-none " +
  "focus-visible:outline-aurora";

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, className = "", ...props }, ref) => (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-caption font-medium text-moon-muted"
        >
          {label}
        </label>
      )}
      <input ref={ref} id={id} className={`${inputBase} ${className}`} {...props} />
    </div>
  )
);
Input.displayName = "Input";
