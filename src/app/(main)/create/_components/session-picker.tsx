import { useId } from 'react'

import type { SessionMode } from '@/lib/widget-link'

import { Card } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export interface SessionPickerProps {
    maxSessionTime: string
    mode: SessionMode
    onModeChange: (mode: SessionMode) => void
    onTimeChange: (value: string) => void
    sessionTime: string
}

const OPTIONS: { label: string; value: SessionMode }[] = [
    { label: 'All day', value: 'all-day' },
    { label: 'Start time', value: 'from-time' },
]

export default function CreateSessionPicker({
    maxSessionTime,
    mode,
    onModeChange,
    onTimeChange,
    sessionTime,
}: SessionPickerProps) {
    const labelId = useId()
    const timeId = useId()

    return (
        <Card className="border-border-secondary bg-bg-elevated space-y-3 rounded-2xl p-4 shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
            <div>
                <p className="text-text text-sm font-semibold" id={labelId}>
                    Session tracking
                </p>
                <p className="text-text-muted mt-0.5 text-xs">
                    Choose whether the widget tracks today or starts from a
                    custom time.
                </p>
            </div>

            <ToggleGroup
                aria-labelledby={labelId}
                className="flex-wrap"
                type="single"
                value={mode}
                variant="button"
                onValueChange={value => {
                    const option = OPTIONS.find(item => item.value === value)

                    if (option) {
                        onModeChange(option.value)
                    }
                }}>
                {OPTIONS.map(option => (
                    <ToggleGroupItem key={option.value} value={option.value}>
                        {option.label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>

            {mode === 'from-time' ? (
                <div className="space-y-1.5">
                    <label
                        className="text-text-muted block text-xs"
                        htmlFor={timeId}>
                        Session start
                    </label>
                    <input
                        className="bg-bg-base text-text border-border-secondary focus:border-accent focus-visible:ring-accent/60 h-11 w-full rounded-2xl border px-4 text-sm outline-none focus-visible:ring-2"
                        id={timeId}
                        max={maxSessionTime}
                        type="datetime-local"
                        value={sessionTime}
                        onChange={event => {
                            onTimeChange(event.target.value)
                        }}
                    />
                </div>
            ) : null}
        </Card>
    )
}
