import { z } from 'zod'
import { create } from 'zustand'
import { persist, type PersistStorage } from 'zustand/middleware'

import { puuidSchema } from '@/lib/riot/riot.schemas'
import { type BuilderSettings, builderSettingsSchema } from '@/lib/widget-link'

import { useHydrationReady } from './use-hydration-ready'

interface BuilderAccount {
    puuid: string
    settings: BuilderSettings
}

interface BuilderState {
    account: BuilderAccount | null
}

const ACCOUNT_STORAGE_KEY = 'statbox.builder.account'

const LEGACY_PUUID_STORAGE_KEY = 'statbox.builder.puuid'
const LEGACY_SETTINGS_STORAGE_KEY = 'statbox.builder.settings'

const builderAccountSchema = z.object({
    puuid: z.string().trim().pipe(puuidSchema),
    settings: builderSettingsSchema,
})

export class BuilderStorageError extends Error {
    constructor(cause: unknown) {
        super('The browser refused to store the builder account', { cause })
        this.name = 'BuilderStorageError'
    }
}

let reportedBlockedStorage = false
let writeFailure: undefined | { cause: unknown }

const accountStorage: PersistStorage<BuilderState> = {
    getItem: () => {
        const account = readAccount()

        return account === null ? null : { state: { account } }
    },
    removeItem: () => {
        try {
            window.localStorage.removeItem(ACCOUNT_STORAGE_KEY)
            window.localStorage.removeItem(LEGACY_PUUID_STORAGE_KEY)
            window.localStorage.removeItem(LEGACY_SETTINGS_STORAGE_KEY)
        } catch (error) {
            console.error('[builder] could not clear the saved account:', error)
        }
    },
    setItem: (name, { state: { account } }) => {
        if (account === null) {
            accountStorage.removeItem(name)

            return
        }

        try {
            window.localStorage.setItem(name, JSON.stringify(account))
        } catch (cause) {
            writeFailure = { cause }
        }
    },
}

const useBuilderStore = create<BuilderState>()(
    persist((): BuilderState => ({ account: null }), {
        name: ACCOUNT_STORAGE_KEY,
        storage: accountStorage,
    })
)

export function clearBuilderAccount() {
    useBuilderStore.setState({ account: null })
}

export function getBuilderAccount(): BuilderAccount | null {
    return useBuilderStore.getState().account
}

export function saveBuilderAccount(account: BuilderAccount) {
    const failure = write(account)

    if (failure) {
        throw new BuilderStorageError(failure.cause)
    }
}

export function updateBuilderSettings(
    puuid: string,
    settings: BuilderSettings
): boolean {
    if (getBuilderAccount()?.puuid !== puuid) {
        return false
    }

    const failure = write({ puuid, settings })

    if (failure) {
        console.error('[builder] could not store the settings:', failure.cause)

        return false
    }

    return true
}

export function useBuilderAccount() {
    const ready = useHydrationReady()
    const account = useBuilderStore(state => state.account)

    return ready ? account : null
}

function consumeWriteFailure() {
    const failure = writeFailure

    writeFailure = undefined

    return failure
}

function migrateLegacyAccount(storage: Storage, account: BuilderAccount) {
    try {
        storage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account))
        storage.removeItem(LEGACY_PUUID_STORAGE_KEY)
        storage.removeItem(LEGACY_SETTINGS_STORAGE_KEY)
    } catch (error) {
        reportBlockedStorage(error)
    }
}

function parseAccount(value: unknown): BuilderAccount | null {
    const parsed = builderAccountSchema.safeParse(value)

    return parsed.success ? parsed.data : null
}

function parseJson(raw: null | string): unknown {
    if (raw === null) {
        return null
    }

    try {
        return JSON.parse(raw) as unknown
    } catch {
        return null
    }
}

function readAccount(): BuilderAccount | null {
    if (typeof window === 'undefined') {
        return null
    }

    try {
        const storage = window.localStorage
        const raw = storage.getItem(ACCOUNT_STORAGE_KEY)

        if (raw !== null) {
            return parseAccount(parseJson(raw))
        }

        const legacy = parseAccount({
            puuid: storage.getItem(LEGACY_PUUID_STORAGE_KEY),
            settings: parseJson(storage.getItem(LEGACY_SETTINGS_STORAGE_KEY)),
        })

        if (legacy) {
            migrateLegacyAccount(storage, legacy)
        }

        return legacy
    } catch (error) {
        reportBlockedStorage(error)

        return null
    }
}

function reportBlockedStorage(error: unknown) {
    if (reportedBlockedStorage) {
        return
    }

    reportedBlockedStorage = true
    console.warn('[builder] browser storage is unavailable:', error)
}

function write(account: BuilderAccount) {
    const previous = getBuilderAccount()

    consumeWriteFailure()
    useBuilderStore.setState({ account })

    const failure = consumeWriteFailure()

    if (failure) {
        useBuilderStore.setState({ account: previous })
        consumeWriteFailure()
    }

    return failure
}

if (typeof window !== 'undefined') {
    window.addEventListener('storage', () => {
        useBuilderStore.setState({ account: readAccount() })
    })
}
