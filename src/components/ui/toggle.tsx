'use client'

import type * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Toggle as TogglePrimitive } from 'radix-ui'

const toggleVariants = cva(
    "group/toggle inline-flex items-center justify-center gap-1 font-semibold whitespace-nowrap transition outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:pointer-events-none disabled:opacity-60 data-[state=on]:bg-accent data-[state=on]:text-bg-base [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        defaultVariants: {
            size: 'default',
            variant: 'default',
        },
        variants: {
            size: {
                default: '',
            },
            variant: {
                button: 'h-9 rounded-xl border border-border-secondary bg-bg-elevated px-3 text-sm text-text hover:border-border-hover hover:bg-bg-soft data-[state=on]:border-transparent data-[state=on]:shadow-[0_14px_34px_rgba(244,201,93,0.2)] data-[state=on]:hover:bg-[#ffd978]',
                card: 'block w-full rounded-2xl border border-border-secondary bg-bg-elevated px-3.5 py-3 text-left font-normal whitespace-normal text-text hover:border-border-hover data-[state=on]:border-accent',
                default:
                    'min-w-14 rounded-xl border border-border-secondary bg-bg-elevated px-3 py-2 text-xs tracking-[0.08em] text-text-muted hover:border-border-hover hover:text-text data-[state=on]:border-accent',
            },
        },
    }
)

function Toggle({
    className,
    size = 'default',
    variant = 'default',
    ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
    VariantProps<typeof toggleVariants>) {
    return (
        <TogglePrimitive.Root
            className={cn(toggleVariants({ className, size, variant }))}
            data-slot="toggle"
            {...props}
        />
    )
}

export { Toggle, toggleVariants }
