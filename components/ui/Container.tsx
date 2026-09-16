import { cn } from '@/lib/utils'
import React from 'react'

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export function Container({ children, className, ...props }: ContainerProps) {
  return (
    <div 
      className={cn("w-[min(1160px,calc(100%-36px))] mx-auto", className)} 
      {...props}
    >
      {children}
    </div>
  )
}
