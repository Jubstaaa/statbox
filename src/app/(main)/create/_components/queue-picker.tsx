import { useId } from 'react'

import type { RankedQueue } from '@/lib/riot/riot.types'

import { Card } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export interface QueuePickerProps {
    onSelect: (queue: RankedQueue) => void
    queue: RankedQueue
}

const OPTIONS: { label: string; value: RankedQueue }[] = [
    { label: 'SoloQ', value: 'solo' },
    { label: 'Flex', value: 'flex' },
]

export default function CreateQueuePicker({
    onSelect,
    queue,
}: QueuePickerProps) {
    const labelId = useId()

    return (
        <Card className="border-border-secondary bg-bg-elevated space-y-3 rounded-2xl p-4 shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
            <div>
                <p className="text-text text-sm font-semibold" id={labelId}>
                    Queue
                </p>
                <p className="text-text-muted mt-0.5 text-xs">
                    Choose whether the widget uses SoloQ or Flex ranked data.
                </p>
            </div>

            <ToggleGroup
                aria-labelledby={labelId}
                className="flex-wrap"
                type="single"
                value={queue}
                variant="button"
                onValueChange={value => {
                    const option = OPTIONS.find(item => item.value === value)

                    if (option) {
                        onSelect(option.value)
                    }
                }}>
                {OPTIONS.map(option => (
                    <ToggleGroupItem key={option.value} value={option.value}>
                        {option.label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </Card>
    )
}
