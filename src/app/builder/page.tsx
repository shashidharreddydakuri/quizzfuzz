'use client';

import { useState, useEffect, Suspense } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableQuestionItem } from '@/components/builder/SortableQuestionItem';
import { Question, Quiz, DEFAULT_MCQ_OPTIONS, DEFAULT_TF_OPTIONS, DEFAULT_POLL_OPTIONS } from '@/types/game';
import { QuestionEditor } from '@/components/builder/QuestionEditor';
import { Plus, Save, ChevronLeft, Loader2, Play, Gamepad2, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { saveQuiz, getQuiz } from '@/app/actions/kahoot';
import { createSession } from '@/app/actions/game';
import { useRouter, useSearchParams } from 'next/navigation';

function BuilderContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const idParam = searchParams.get('id');

    const [isSaving, setIsSaving] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [isLoading, setIsLoading] = useState(!!idParam);

    const [quiz, setQuiz] = useState<Partial<Quiz>>({
        title: 'Untitled Quiz',
        description: '',
    });

    const [questions, setQuestions] = useState<Question[]>([
        {
            id: '00000000-0000-0000-0000-000000000000',
            kahoot_id: '',
            type: 'mcq',
            text: '',
            options: JSON.parse(JSON.stringify(DEFAULT_MCQ_OPTIONS)),
            time_limit: 20,
            points: 1000,
            order: 0,
        },
    ]);

    const [activeQuestionId, setActiveQuestionId] = useState<string>(questions[0].id);

    useEffect(() => {
        if (idParam) {
            getQuiz(idParam).then(result => {
                if (result.quiz) {
                    setQuiz(result.quiz);
                    if (result.questions && result.questions.length > 0) {
                        setQuestions(result.questions);
                        setActiveQuestionId(result.questions[0].id);
                    }
                }
                setIsLoading(false);
            });
        }
    }, [idParam]);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const activeQuestion = questions.find(q => q.id === activeQuestionId);

    const addQuestion = () => {
        const newQuestion: Question = {
            id: uuidv4(),
            kahoot_id: quiz.id || '',
            type: 'mcq',
            text: '',
            options: JSON.parse(JSON.stringify(DEFAULT_MCQ_OPTIONS)),
            time_limit: 20,
            points: 1000,
            order: questions.length,
        };
        setQuestions(prev => [...prev, newQuestion]);
        setActiveQuestionId(newQuestion.id);
    };

    const updateQuestion = (updates: Partial<Question>) => {
        setQuestions(prev => prev.map(q => {
            if (q.id === activeQuestionId) {
                if (updates.type && updates.type !== q.type) {
                    let newOptions = DEFAULT_MCQ_OPTIONS;
                    if (updates.type === 'tf') newOptions = DEFAULT_TF_OPTIONS;
                    if (updates.type === 'poll') newOptions = DEFAULT_POLL_OPTIONS;
                    return { ...q, ...updates, options: JSON.parse(JSON.stringify(newOptions)) };
                }
                return { ...q, ...updates };
            }
            return q;
        }));
    };

    const deleteQuestion = () => {
        if (!activeQuestionId) return;
        setQuestions(prev => {
            const filtered = prev.filter(q => q.id !== activeQuestionId);
            if (filtered.length > 0) {
                setActiveQuestionId(filtered[filtered.length - 1].id);
            } else {
                if (filtered.length === 0) {
                    const newQ = {
                        id: uuidv4(),
                        kahoot_id: quiz.id || '',
                        type: 'mcq' as const,
                        text: '',
                        options: JSON.parse(JSON.stringify(DEFAULT_MCQ_OPTIONS)),
                        time_limit: 20,
                        points: 1000,
                        order: 0,
                    };
                    setActiveQuestionId(newQ.id);
                    return [newQ];
                }
                setActiveQuestionId('');
            }
            return filtered;
        });
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (active.id !== over?.id) {
            setQuestions((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id);
                const newIndex = items.findIndex((item) => item.id === over?.id);

                const newOrder = arrayMove(items, oldIndex, newIndex).map((q, idx) => ({
                    ...q,
                    order: idx,
                }));
                return newOrder;
            });
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        setSaveError('');
        try {
            const quizToSave: Quiz = {
                id: quiz.id || uuidv4(),
                title: quiz.title || 'Untitled Quiz',
                description: quiz.description || '',
                creator_id: quiz.creator_id || '',
                is_public: quiz.is_public || false,
                questions: questions.map((q, idx) => ({ ...q, order: idx })),
                created_at: quiz.created_at || new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };

            const result = await saveQuiz(quizToSave, questions);

            if (result.error) {
                setSaveError(result.error);
                if (result.error.toLowerCase().includes('logged in')) {
                    router.push('/login');
                }
            } else if (result.quiz) {
                setQuiz(prev => ({ ...prev, ...result.quiz }));
            }
        } catch (error) {
            console.error('Failed to save quiz:', error);
            setSaveError('An unexpected error occurred.');
        } finally {
            setIsSaving(false);
        }
    };

    const handlePlay = async () => {
        setIsPlaying(true);
        await handleSave();

        if (quiz.id) {
            await createSession(quiz.id);
        }
        setIsPlaying(false);
    };

    if (isLoading) {
        return (
            <div className="bg-game min-h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
            </div>
        )
    }

    return (
        <div className="flex h-screen bg-game font-sans overflow-hidden">
            {/* Sidebar */}
            <div className="w-72 bg-black/40 backdrop-blur-lg border-r border-white/10 flex flex-col">
                <div className="p-4 border-b border-white/10 flex items-center gap-3">
                    <Link href="/dashboard" className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/60 hover:text-white">
                        <ChevronLeft className="w-5 h-5" />
                    </Link>
                    <div className="flex items-center gap-2">
                        <Gamepad2 className="w-5 h-5 text-violet-400" />
                        <span className="font-bold text-white">Quiz Builder</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    <DndContext
                        id="builder-dnd"
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={questions}
                            strategy={verticalListSortingStrategy}
                        >
                            {questions.map((q, idx) => (
                                <SortableQuestionItem
                                    key={q.id}
                                    question={q}
                                    index={idx}
                                    isActive={activeQuestionId === q.id}
                                    onClick={() => setActiveQuestionId(q.id)}
                                />
                            ))}
                        </SortableContext>
                    </DndContext>

                    <button
                        onClick={addQuestion}
                        className="w-full py-3 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/20 hover:border-violet-500 hover:text-violet-400 transition-colors text-white/50 font-medium"
                    >
                        <Plus className="w-4 h-4" /> Add Question
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-full relative">
                <header className="h-16 bg-black/40 backdrop-blur-lg border-b border-white/10 flex items-center justify-between px-6">
                    <div className="flex items-center gap-3">
                        <Sparkles className="w-5 h-5 text-violet-400" />
                        <input
                            value={quiz.title}
                            onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
                            className="bg-transparent font-bold text-xl text-white outline-none placeholder:text-white/30"
                            placeholder="Enter Quiz Title"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        {saveError && <span className="text-red-400 text-sm font-medium">{saveError}</span>}
                        <button
                            onClick={handlePlay}
                            disabled={isSaving || isPlaying}
                            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50"
                        >
                            {isPlaying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                            Play
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isSaving || isPlaying}
                            className="btn-glow flex items-center gap-2"
                        >
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {isSaving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-8">
                    {activeQuestion && (
                        <QuestionEditor
                            key={activeQuestion.id}
                            question={activeQuestion}
                            onChange={updateQuestion}
                            onDelete={deleteQuestion}
                        />
                    )}
                </main>
            </div>
        </div>
    );
}

export default function BuilderPage() {
    return (
        <Suspense fallback={
            <div className="bg-game min-h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
            </div>
        }>
            <BuilderContent />
        </Suspense>
    );
}
