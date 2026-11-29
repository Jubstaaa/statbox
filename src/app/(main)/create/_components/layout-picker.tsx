import { useId } from 'react'

import type { WidgetStyle } from '@/lib/riot/riot.types'

import Card from '@/components/card'
import { STYLES } from '@/features/widget-generator/widget-generator.constants'
import { cn } from '@/lib/cn'

export interface LayoutPickerProps {
    onSelect: (style: WidgetStyle) => void
    style: WidgetStyle
}

export default function CreateLayoutPicker({
    onSelect,
    style,
}: LayoutPickerProps) {
    const labelId = useId()

    return (
        <Card className="border-border-secondary bg-bg-elevated space-y-3 rounded-4xl p-4 shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
            <div>
                <p className="text-text text-sm font-semibold" id={labelId}>
                    Choose layout
                </p>
                <p className="text-text-muted mt-1 text-xs">
                    See the final widget first, then lock the style and copy the
                    right URL.
                </p>
            </div>

            <div aria-labelledby={labelId} className="space-y-2" role="group">
                {STYLES.map(item => (
                    <button
                        aria-pressed={style === item.id}
                        className={cn(
                            'block w-full rounded-2xl border px-3.5 py-3 text-left transition',
                            style === item.id
                                ? 'border-accent bg-accent text-bg-base'
                                : 'border-border-secondary bg-bg-elevated text-text hover:border-border-hover'
                        )}
                        key={item.id}
                        onClick={() => {
                            onSelect(item.id)
                        }}
                        type="button">
                        <span className="block text-xs font-semibold">
                            {item.label}
                        </span>
                        <span
                            className={cn(
                                'mt-0.5 block text-xs',
                                style === item.id
                                    ? 'text-bg-base/75'
                                    : 'text-text-subtle'
                            )}>
                            {item.desc}
                        </span>
                    </button>
                ))}
            </div>
        </Card>
    )
}
