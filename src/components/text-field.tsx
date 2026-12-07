import { cn } from 'cn'
import { type ComponentProps, useId } from 'react'

import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export interface TextFieldProps extends ComponentProps<'input'> {
    description?: string | undefined
    error?: string | undefined
    label: string
}

export default function TextField({
    className,
    description,
    error,
    label,
    ...props
}: TextFieldProps) {
    const id = useId()
    const descriptionId = description ? `${id}-description` : undefined
    const errorId = error ? `${id}-error` : undefined
    const describedBy =
        [descriptionId, errorId].filter(Boolean).join(' ') || undefined

    return (
        <Field className={cn('gap-1.5', className)}>
            <FieldLabel
                className="text-text-strong text-[11px] font-semibold tracking-[0.18em] uppercase"
                htmlFor={id}>
                {label}
            </FieldLabel>
            <Input
                aria-describedby={describedBy}
                aria-invalid={error ? true : undefined}
                className="bg-bg-elevated dark:bg-bg-elevated text-text placeholder:text-text-subtle border-border-secondary focus-visible:border-accent focus-visible:ring-accent/60 aria-invalid:border-loss/50 dark:aria-invalid:border-loss/50 aria-invalid:focus-visible:border-loss aria-invalid:focus-visible:ring-loss/60 h-12 rounded-2xl px-4 text-sm focus-visible:ring-2 md:text-sm"
                id={id}
                {...props}
            />
            {description ? (
                <FieldDescription
                    className="text-text-subtle mt-0 text-xs"
                    id={descriptionId}>
                    {description}
                </FieldDescription>
            ) : null}
            {error ? (
                <FieldError className="text-loss text-xs" id={errorId}>
                    {error}
                </FieldError>
            ) : null}
        </Field>
    )
}
