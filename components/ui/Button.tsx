import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-medium rounded-input whitespace-nowrap cursor-pointer transition-colors transition-transform duration-150 active:translate-y-px disabled:opacity-45 disabled:cursor-not-allowed disabled:translate-y-0';

  const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-accent text-accent-ink border border-accent hover:bg-accent-2',
    secondary: 'bg-paper-2 text-ink border border-rule hover:bg-paper-3 hover:border-rule-2',
    danger: 'bg-error text-accent-ink border border-error hover:opacity-90',
    ghost: 'bg-transparent text-ink-2 border border-transparent hover:bg-paper-3 hover:text-ink',
  };

  const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'min-h-[36px] px-3 text-sm',
    md: 'min-h-[42px] px-4 text-sm',
    lg: 'min-h-[46px] px-6 text-base',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
