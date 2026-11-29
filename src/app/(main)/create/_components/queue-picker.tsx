import { useId } from 'react'

import type { RankedQueue } from '@/lib/riot/riot.types'

import Button from '@/components/button'
import Card from '@/components/card'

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

            <div
                aria-labelledby={labelId}
                className="flex flex-wrap gap-2"
                role="group">
                {OPTIONS.map(option => (
                    <Button
                        aria-pressed={queue === option.value}
                        key={option.value}
                        onClick={() => {
                            onSelect(option.value)
                        }}
                        size="sm"
                        variant={
                            queue === option.value ? 'primary' : 'secondary'
                        }>
                        {option.label}
                    </Button>
                ))}
            </div>
        </Card>
    )
}
