'use server'

import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export async function joinSession(pin: string, nickname: string) {
    const supabase = await createClient()

    // 1. Find Session
    const { data: session } = await supabase
        .from('sessions')
        .select('id, status')
        .eq('pin', pin)
        .single()

    if (!session) {
        return { error: 'Game not found. Check the PIN!' }
    }

    if (session.status !== 'lobby') {
        // Optionally allow re-join if cookie exists?
        // For now, block new joins if game started (classic Kahoot allows late join usually, but let's keep simple)
        // return { error: 'Game has already started!' }
    }

    // 2. Create Player
    const { data: player, error } = await supabase
        .from('players')
        .insert({
            session_id: session.id,
            nickname,
            score: 0
        })
        .select()
        .single()

    if (error) {
        console.error('Join error:', error)
        return { error: 'Failed to join game.' }
    }

    // 3. Store player ID in cookie for re-connection/state persistence
    const cookieStore = await cookies()
    cookieStore.set('player_id', player.id, { httpOnly: true, secure: true })
    cookieStore.set('session_id', session.id, { httpOnly: true, secure: true })

    // 4. Redirect to Player View
    redirect(`/play/${session.id}`)
}

export async function submitAnswer(sessionId: string, playerId: string, questionId: string, optionId: string, timeTaken: number) {
    const supabase = await createClient()

    console.log('[submitAnswer] Called with:', { sessionId, playerId, questionId, optionId, timeTaken })

    // 1. Verify if question is active? (Optional for MVP)

    // 2. Check if answer matches correct option
    const { data: question, error: questionError } = await supabase
        .from('questions')
        .select('id, type, options, points')
        .eq('id', questionId)
        .single()

    if (questionError) {
        console.error('[submitAnswer] Question lookup error:', questionError)
        return { error: 'Question not found' }
    }

    if (!question) {
        console.error('[submitAnswer] Question not found for ID:', questionId)
        return { error: 'Question not found' }
    }

    console.log('[submitAnswer] Question from DB:', JSON.stringify(question, null, 2))

    const isPoll = question.type === 'poll'
    console.log('[submitAnswer] Question type:', question.type, '| isPoll:', isPoll)

    // Logic: Find option with optionId and check isCorrect (skip for polls)
    const options = question.options as any[]
    console.log('[submitAnswer] Options from DB:', JSON.stringify(options, null, 2))
    console.log('[submitAnswer] Looking for optionId:', optionId)

    const selectedOption = options.find((o: any) => o.id === optionId)
    console.log('[submitAnswer] Selected Option:', JSON.stringify(selectedOption, null, 2))

    // For polls, there's no correct answer - it's just a vote
    const isCorrect = isPoll ? false : (selectedOption?.isCorrect === true)
    const pointsAwarded = isPoll ? 0 : (isCorrect ? (question.points || 1000) : 0)

    console.log('[submitAnswer] isCorrect:', isCorrect, '| pointsAwarded:', pointsAwarded)

    // 3. Insert Answer
    const { error } = await supabase
        .from('answers')
        .insert({
            player_id: playerId,
            question_id: questionId,
            option_id: optionId,
            is_correct: isCorrect,
            points: pointsAwarded
        })

    if (error) {
        if (error.code === '23505') { // Unique violation
            console.log('[submitAnswer] Duplicate answer detected')
            return { error: 'You already answered!' }
        }
        console.error('[submitAnswer] Insert error:', error)
        return { error: 'Failed to submit answer' }
    }

    // 4. Update Player Score (Skip for polls)
    if (!isPoll && isCorrect) {
        console.log('[submitAnswer] Correct answer! Updating score...')
        const { data: player, error: playerError } = await supabase
            .from('players')
            .select('score')
            .eq('id', playerId)
            .single()

        if (playerError) {
            console.error('[submitAnswer] Player lookup error:', playerError)
        } else if (player) {
            const newScore = (player.score || 0) + pointsAwarded
            console.log('[submitAnswer] Updating player score from', player.score, 'to', newScore)

            const { error: updateError } = await supabase
                .from('players')
                .update({ score: newScore })
                .eq('id', playerId)

            if (updateError) {
                console.error('[submitAnswer] Score update error:', updateError)
            } else {
                console.log('[submitAnswer] Score updated successfully!')
            }
        }
    } else if (isPoll) {
        console.log('[submitAnswer] Poll vote recorded, no score update')
    } else {
        console.log('[submitAnswer] Incorrect answer, no points awarded')
    }

    return { success: true, isCorrect, isPoll, points: pointsAwarded }
}

