import React, { useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium mb-1.5 text-ink-2"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`w-full min-h-[42px] px-3.5 py-2 rounded-input border bg-paper-2 text-ink placeholder:text-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          error ? 'border-error' : 'border-rule hover:border-rule-2 focus:border-accent'
        } ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
