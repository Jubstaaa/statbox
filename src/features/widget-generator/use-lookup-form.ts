import type { ChangeEvent, SubmitEvent } from 'react'

import { useCallback, useState } from 'react'
import { z } from 'zod'

import type { Region } from '@/lib/riot/riot.types'

import {
    type WidgetGeneratorFormErrors,
    widgetGeneratorFormSchema,
} from './widget-generator.form.schema'

interface LookupFormOptions {
    lookUp: (params: { name: string; region: Region; tag: string }) => void
    reset: () => void
}

export function useLookupForm({ lookUp, reset }: LookupFormOptions) {
    const [name, setName] = useState('')
    const [tag, setTag] = useState('')
    const [region, setRegion] = useState<Region>('EUW')
    const [formErrors, setFormErrors] = useState<WidgetGeneratorFormErrors>({})

    const handleNameChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            setName(event.target.value)
        },
        []
    )

    const handleTagChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            setTag(event.target.value)
        },
        []
    )

    const createRegionSelectHandler = useCallback(
        (value: Region) => () => {
            setRegion(value)
        },
        []
    )

    const handleSubmit = useCallback(
        (event: SubmitEvent<HTMLFormElement>) => {
            event.preventDefault()

            reset()
            const parsed = widgetGeneratorFormSchema.safeParse({ name, tag })

            if (!parsed.success) {
                const { fieldErrors } = z.flattenError(parsed.error)

                setFormErrors({
                    name: fieldErrors.name?.[0],
                    tag: fieldErrors.tag?.[0],
                })
                return
            }

            setFormErrors({})

            lookUp({
                name: parsed.data.name,
                region,
                tag: parsed.data.tag,
            })
        },
        [lookUp, name, region, reset, tag]
    )

    return {
        createRegionSelectHandler,
        formErrors,
        handleNameChange,
        handleSubmit,
        handleTagChange,
        name,
        region,
        tag,
    }
}
