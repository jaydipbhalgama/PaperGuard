import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      error,
      hint,
      leftIcon,
      rightAdornment,
      className = "",
      ...props
    },
    ref
  ) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--pg-text)]"
        >
          {label}
        </label>
        <div className="relative flex items-center">
          {leftIcon && (
            <span
              className="pointer-events-none absolute left-3.5 text-[var(--pg-muted)]"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${inputId}-error`
                : hint
                ? `${inputId}-hint`
                : undefined
            }
            className={`w-full h-11 rounded-[12px] bg-[var(--pg-input-bg)] text-sm text-[var(--pg-text)] placeholder:text-[var(--pg-muted)]/70 border transition-colors duration-200 ${
              leftIcon ? "pl-10" : "pl-3.5"
            } ${rightAdornment ? "pr-11" : "pr-3.5"} ${
              error
                ? "border-[#EF4444] focus:border-[#EF4444]"
                : "border-[var(--pg-border-strong)] focus:border-[#2563EB]"
            } ${className}`}
            {...props}
          />
          {rightAdornment && (
            <div className="absolute right-2 flex items-center">
              {rightAdornment}
            </div>
          )}
        </div>
        {error ? (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="text-xs font-medium text-[#EF4444]"
          >
            {error}
          </p>
        ) : hint ? (
          <p id={`${inputId}-hint`} className="text-xs text-[var(--pg-muted)]">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
