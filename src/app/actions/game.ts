'use server'

import { createClient } from '@/lib/supabase-server'
import { generateGamePIN } from '@/lib/utils'
import { redirect } from 'next/navigation'

export async function createSession(kahootId: string) {
    const supabase = await createClient()

    // 1. Get current user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'You must be logged in to host a game.' }
    }

    // 2. Generate unique PIN (simple Retry logic)
    let pin = generateGamePIN()
    let isUnique = false
    let attempts = 0

    while (!isUnique && attempts < 5) {
        const { data } = await supabase.from('sessions').select('id').eq('pin', pin).single()
        if (!data) {
            isUnique = true
        } else {
            pin = generateGamePIN()
            attempts++
        }
    }

    if (!isUnique) {
        return { error: 'Failed to generate a unique PIN. Please try again.' }
    }

    // 3. Create Session
    const { data: session, error } = await supabase
        .from('sessions')
        .insert({
            kahoot_id: kahootId,
            host_id: user.id,
            pin,
            status: 'lobby',
            current_question: 0
        })
        .select()
        .single()

    if (error) {
        console.error('Error creating session:', error)
        return { error: 'Failed to create game session.' }
    }

    // 4. Redirect to Host View
    redirect(`/host/${session.id}`)
}
