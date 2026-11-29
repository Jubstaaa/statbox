import { useId } from 'react'

import type { SessionMode } from '@/features/widget-generator/widget-generator.payload'

import Button from '@/components/button'
import Card from '@/components/card'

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

            <div
                aria-labelledby={labelId}
                className="flex flex-wrap gap-2"
                role="group">
                {OPTIONS.map(option => (
                    <Button
                        aria-pressed={mode === option.value}
                        key={option.value}
                        onClick={() => {
                            onModeChange(option.value)
                        }}
                        size="sm"
                        variant={
                            mode === option.value ? 'primary' : 'secondary'
                        }>
                        {option.label}
                    </Button>
                ))}
            </div>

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
                        onChange={event => {
                            onTimeChange(event.target.value)
                        }}
                        type="datetime-local"
                        value={sessionTime}
                    />
                </div>
            ) : null}
        </Card>
    )
}
