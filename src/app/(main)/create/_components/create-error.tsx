'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { describeSavedAccountError } from '@/features/widget-generator/widget-generator.messages'

interface CreateErrorProps {
    error: unknown
}

export default function CreateError({ error }: CreateErrorProps) {
    const { message, needsNewAccount } = describeSavedAccountError(error)

    return (
        <Card className="border-border-secondary bg-bg-elevated space-y-5 rounded-4xl p-6 shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
            <div>
                <p className="text-loss text-[11px] font-semibold tracking-[0.22em] uppercase">
                    Summoner error
                </p>
                <h2 className="text-text mt-2 text-2xl font-black">
                    {needsNewAccount
                        ? 'Account unavailable'
                        : 'Riot is not answering'}
                </h2>
                <p className="text-text-muted mt-2 text-sm leading-relaxed">
                    {message}
                </p>
            </div>
            <div className="flex flex-wrap gap-3">
                <Button asChild variant="secondary">
                    <Link href="/">
                        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                        Back home
                    </Link>
                </Button>
            </div>
        </Card>
    )
}
