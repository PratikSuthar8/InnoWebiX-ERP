import React from 'react';
import { cn } from '../../lib/utils';

export const Avatar = React.forwardRef(({ className, children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn('relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full', className)}
      {...props}
    >
      {children}
    </div>
  );
});
Avatar.displayName = 'Avatar';

export const AvatarImage = React.forwardRef(({ className, src, alt, ...props }, ref) => {
  return <img ref={ref} src={src} alt={alt} className={cn('aspect-square h-full w-full', className)} {...props} />;
});
AvatarImage.displayName = 'AvatarImage';

export const AvatarFallback = React.forwardRef(({ className, children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn('flex h-full w-full items-center justify-center rounded-full bg-muted', className)}
      {...props}
    >
      {children}
    </div>
  );
});
AvatarFallback.displayName = 'AvatarFallback';
