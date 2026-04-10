import React from 'react';
import { cn } from '../../lib/utils';

export const Input = React.forwardRef(({ className, error, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        'w-full px-3 py-2 text-sm border rounded-lg bg-background text-foreground',
        'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        error ? 'border-danger' : 'border-border',
        className
      )}
      {...props}
    />
  );
});

Input.displayName = 'Input';
