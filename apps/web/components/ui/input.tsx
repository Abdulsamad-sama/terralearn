import { forwardRef, useId, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type Props = ComponentPropsWithoutRef<"input"> & {
  error?: string;
};

const Input = forwardRef<HTMLInputElement, Props>(
  ({ className, error, id: externalId, ...props }, ref) => {
    const generatedId = useId();
    const id = externalId ?? generatedId;
    const errorId = `${id}-error`;

    return (
      <div>
        <input
          id={id}
          ref={ref}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "w-full rounded-input border border-border-muted bg-paper px-4 py-3 text-ink",
            "outline-none transition-shadow",
            "focus:ring-2 focus:ring-brand-accent/60",
            "disabled:opacity-60",
            "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
            className,
          )}
          {...props}
        />
        {error && (
          <p id={errorId} role="alert" className="mt-1 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
