"use client"

import { useEffect, useRef, useState } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import type { VariantProps } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { cn } from "@/lib/cn"
import { buttonVariants } from "@/components/ui/button-variants"

// The buttonVariants definition has been moved to a server-safe module.

type ButtonProps = ButtonPrimitive.Props & VariantProps<typeof buttonVariants> & {
  loading?: boolean
  loadingLabel?: string
}

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  loadingLabel,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const [showSpinner, setShowSpinner] = useState(false)
  const spinnerShownAt = useRef<number | null>(null)
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (loading) {
      if (hideTimer.current) clearTimeout(hideTimer.current)
      showTimer.current = setTimeout(() => {
        spinnerShownAt.current = Date.now()
        setShowSpinner(true)
      }, 150)
    } else {
      if (showTimer.current) clearTimeout(showTimer.current)
      const remaining = spinnerShownAt.current === null
        ? 0
        : Math.max(0, 300 - (Date.now() - spinnerShownAt.current))
      hideTimer.current = setTimeout(() => {
        spinnerShownAt.current = null
        setShowSpinner(false)
      }, remaining)
    }

    return () => {
      if (showTimer.current) clearTimeout(showTimer.current)
    }
  }, [loading])

  return (
    <ButtonPrimitive
      data-slot="button"
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }), loading && "relative")}
      disabled={disabled || loading}
      {...props}
    >
      {children}
      {showSpinner ? (
        <LoaderCircle aria-hidden="true" className="absolute size-4 motion-safe:animate-spin" />
      ) : null}
      {loading && loadingLabel ? (
        <span className="sr-only" role="status">{loadingLabel}</span>
      ) : null}
    </ButtonPrimitive>
  )
}

export { Button }
