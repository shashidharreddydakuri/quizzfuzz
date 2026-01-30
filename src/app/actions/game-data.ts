'use server'

import { createClient } from '@/lib/supabase-server'

export async function getGameQuestions(kahootId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('kahoot_id', kahootId)
        .order('order', { ascending: true })

    if (error) {
        console.error('Error fetching questions:', error)
        return []
    }

    return data
}

export async function getPollResults(questionId: string) {
    const supabase = await createClient()

    // Get all answers for this question and count by option_id
    const { data: answers, error } = await supabase
        .from('answers')
        .select('option_id')
        .eq('question_id', questionId)

    if (error) {
        console.error('Error fetching poll results:', error)
        return {}
    }

    // Count votes per option
    const voteCounts: Record<string, number> = {}
    for (const answer of answers || []) {
        voteCounts[answer.option_id] = (voteCounts[answer.option_id] || 0) + 1
    }

    return voteCounts
}
