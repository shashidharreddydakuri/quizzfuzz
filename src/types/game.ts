export type QuestionType = 'mcq' | 'tf' | 'poll';

export interface QuestionOption {
    id: string;
    text: string;
    isCorrect: boolean;
}

export interface Question {
    id: string;
    kahoot_id: string;
    type: QuestionType;
    text: string;
    image_url?: string;
    options: QuestionOption[];
    time_limit: number;
    points: number;
    order: number;
}

export interface Quiz {
    id: string;
    title: string;
    description?: string;
    creator_id: string;
    is_public: boolean;
    created_at: string;
    updated_at: string;
    questions?: Question[];
}

export const DEFAULT_MCQ_OPTIONS: QuestionOption[] = [
    { id: '1', text: '', isCorrect: false },
    { id: '2', text: '', isCorrect: false },
    { id: '3', text: '', isCorrect: false },
    { id: '4', text: '', isCorrect: false },
];

export const DEFAULT_TF_OPTIONS: QuestionOption[] = [
    { id: 'true', text: 'True', isCorrect: true },
    { id: 'false', text: 'False', isCorrect: false },
];

export const DEFAULT_POLL_OPTIONS: QuestionOption[] = [
    { id: '1', text: '', isCorrect: false },
    { id: '2', text: '', isCorrect: false },
];
