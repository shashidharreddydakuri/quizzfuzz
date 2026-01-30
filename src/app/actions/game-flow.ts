'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

export async function startGame(sessionId: string) {
    const supabase = await createClient()

    // Update session status to 'playing'
    const { error } = await supabase
        .from('sessions')
        .update({ status: 'playing', current_question: 0 })
        .eq('id', sessionId)

    if (error) {
        console.error('Error starting game:', error)
        return { error: 'Failed to start game.' }
    }

    revalidatePath(`/host/${sessionId}`)
    return { success: true }
}

export async function nextQuestion(sessionId: string, nextIndex: number) {
    const supabase = await createClient()

    // Update current_question index AND set status back to playing
    const { error } = await supabase
        .from('sessions')
        .update({
            current_question: nextIndex,
            status: 'playing'
        })
        .eq('id', sessionId)

    if (error) {
        console.error('Error advancing question:', error)
        return { error: 'Failed to advance question.' }
    }

    revalidatePath(`/host/${sessionId}`)
    return { success: true }
}

export async function goToLeaderboard(sessionId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('sessions')
        .update({ status: 'leaderboard' })
        .eq('id', sessionId)

    if (error) {
        console.error('Error going to leaderboard:', error)
        return { error: 'Failed to go to leaderboard.' }
    }

    revalidatePath(`/host/${sessionId}`)
    return { success: true }
}

export async function goToFinalResults(sessionId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('sessions')
        .update({ status: 'finished' })
        .eq('id', sessionId)

    if (error) {
        console.error('Error going to final results:', error)
        return { error: 'Failed to show final results.' }
    }

    revalidatePath(`/host/${sessionId}`)
    return { success: true }
}
