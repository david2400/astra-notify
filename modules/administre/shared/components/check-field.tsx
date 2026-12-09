/** @format */

'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';

interface CheckFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
}

/** Checkbox nativo compatible con register() de react-hook-form. */
export const CheckField = forwardRef<HTMLInputElement, CheckFieldProps>(
  ({ label, description, className, id, ...rest }, ref) => (
    <label
      htmlFor={id}
      className={`group flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card px-3 py-2.5 transition-colors hover:bg-muted/50 has-[:checked]:border-primary/40 has-[:checked]:bg-accent/60 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 ${className ?? ''}`}>
      <input
        ref={ref}
        id={id}
        type='checkbox'
        className='mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-input accent-[hsl(var(--primary))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
        {...rest}
      />
      <span className='space-y-0.5'>
        <span className='block text-sm font-medium text-foreground'>{label}</span>
        {description ? <span className='block text-xs leading-relaxed text-muted-foreground'>{description}</span> : null}
      </span>
    </label>
  ),
);
CheckField.displayName = 'CheckField';
