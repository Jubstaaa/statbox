import { useId } from 'react'

import type { WidgetStyle } from '@/lib/riot/riot.types'

import { Card } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { STYLES } from '@/features/widget-generator/widget-generator.constants'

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

            <ToggleGroup
                aria-labelledby={labelId}
                className="w-full"
                orientation="vertical"
                type="single"
                value={style}
                variant="card"
                onValueChange={value => {
                    const item = STYLES.find(entry => entry.id === value)

                    if (item) {
                        onSelect(item.id)
                    }
                }}>
                {STYLES.map(item => (
                    <ToggleGroupItem key={item.id} value={item.id}>
                        <span className="block text-xs font-semibold">
                            {item.label}
                        </span>
                        <span className="text-text-subtle group-data-[state=on]/toggle:text-bg-base/75 mt-0.5 block text-xs">
                            {item.desc}
                        </span>
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </Card>
    )
}
