import type * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
    "inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        defaultVariants: {
            size: 'default',
            variant: 'default',
        },
        variants: {
            size: {
                default: 'h-10 rounded-xl px-4 text-sm',
                lg: 'h-12 rounded-2xl px-4 text-sm',
                sm: 'h-9 rounded-xl px-3 text-sm',
            },
            variant: {
                default:
                    'bg-accent text-bg-base shadow-[0_14px_34px_rgba(244,201,93,0.2)] hover:bg-[#ffd978]',
                ghost: 'bg-transparent text-text-muted hover:bg-bg-elevated/70 hover:text-text',
                outline:
                    'border border-border-secondary bg-transparent text-text hover:border-accent hover:text-accent',
                secondary:
                    'border border-border-secondary bg-bg-elevated text-text hover:border-border-hover hover:bg-bg-soft',
            },
        },
    }
)

function Button({
    asChild = false,
    className,
    size = 'default',
    variant = 'default',
    ...props
}: React.ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean
    }) {
    const Comp = asChild ? Slot.Root : 'button'

    return (
        <Comp
            className={cn(buttonVariants({ className, size, variant }))}
            data-size={size}
            data-slot="button"
            data-variant={variant}
            {...props}
        />
    )
}

export { Button, buttonVariants }
