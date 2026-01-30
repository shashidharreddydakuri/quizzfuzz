'use server'

import { createClient } from '@/lib/supabase-server'
import { Quiz, Question } from '@/types/game'
import { revalidatePath } from 'next/cache'

export async function saveQuiz(quiz: Partial<Quiz>, questions: Question[]) {
    const supabase = await createClient()

    // 1. Get current user
    const { data: { user } } = await supabase.auth.getUser()

    let creatorId = user?.id

    if (!creatorId) {
        return { error: 'You must be logged in to save a Quiz.' }
    }

    // 2. Upsert Quiz (DB table is 'kahoots')
    const { data: quizData, error: quizError } = await supabase
        .from('kahoots')
        .upsert({
            id: quiz.id,
            title: quiz.title || 'Untitled Quiz',
            description: quiz.description,
            creator_id: creatorId,
            is_public: quiz.is_public || false,
            updated_at: new Date().toISOString(),
        })
        .select()
        .single()

    if (quizError) {
        console.error('Error saving quiz:', quizError)
        return { error: 'Failed to save Quiz meta data.' }
    }

    const quizId = quizData.id

    // 3. Questions Handling
    // Prepare questions payload
    const questionsPayload = questions.map((q, index) => ({
        id: q.id,
        kahoot_id: quizId,
        type: q.type,
        text: q.text,
        options: q.options,
        time_limit: q.time_limit,
        points: q.points,
        order: index,
    }))

    const { error: questionsError } = await supabase
        .from('questions')
        .upsert(questionsPayload)

    if (questionsError) {
        console.error('Error saving questions:', questionsError)
        return { error: 'Failed to save questions.' }
    }

    // 4. Handle Deletions (Clean up questions removed from UI)
    const newIds = questions.map(q => q.id)

    const { error: deleteError } = await supabase
        .from('questions')
        .delete()
        .eq('kahoot_id', quizId)
        .filter('id', 'not.in', `(${newIds.map(id => `"${id}"`).join(',')})`)

    if (deleteError) {
        console.error('Error cleaning up old questions:', deleteError)
    }

    revalidatePath('/builder')
    return { success: true, quizId, quiz: quizData }
}

export async function getQuiz(id: string) {
    const supabase = await createClient()

    // 1. Fetch Quiz
    const { data: quiz, error: quizError } = await supabase
        .from('kahoots')
        .select('*')
        .eq('id', id)
        .single()

    if (quizError) return { error: 'Quiz not found' }

    // 2. Fetch Questions
    const { data: questions, error: questionsError } = await supabase
        .from('questions')
        .select('*')
        .eq('kahoot_id', id)
        .order('order', { ascending: true })

    if (questionsError) return { error: 'Failed to load questions' }

    return { quiz, questions }
}
