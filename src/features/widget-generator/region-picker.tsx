import { useId } from 'react'

import type { Region } from '@/lib/riot/riot.types'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

import { BUILDER_REGIONS } from './widget-generator.constants'

interface RegionPickerProps {
    onSelect: (region: Region) => void
    value: Region
}

export default function RegionPicker({ onSelect, value }: RegionPickerProps) {
    const labelId = useId()

    return (
        <div className="flex flex-col gap-2">
            <span
                className="text-text-strong text-[11px] font-semibold tracking-[0.18em] uppercase"
                id={labelId}>
                Region
            </span>
            <ToggleGroup
                aria-labelledby={labelId}
                className="w-full flex-wrap"
                type="single"
                value={value}
                onValueChange={value => {
                    const region = BUILDER_REGIONS.find(item => item === value)

                    if (region) {
                        onSelect(region)
                    }
                }}>
                {BUILDER_REGIONS.map(region => (
                    <ToggleGroupItem
                        key={region}
                        className="flex-1 basis-[calc(25%-0.375rem)]"
                        value={region}>
                        {region}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    )
}
