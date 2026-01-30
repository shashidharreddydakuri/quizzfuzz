import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Question } from '@/types/game';
import { GripVertical, HelpCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface SortableQuestionItemProps {
    question: Question;
    index: number;
    isActive: boolean;
    onClick: () => void;
}

const TYPE_LABELS: Record<string, string> = {
    mcq: 'Multiple Choice',
    tf: 'True/False',
    poll: 'Poll',
};

export function SortableQuestionItem({ question, index, isActive, onClick }: SortableQuestionItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: question.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={clsx(
                "group relative flex items-center gap-3 p-3 rounded-xl border-2 transition-all select-none",
                isActive
                    ? 'border-violet-500 bg-violet-500/10'
                    : 'border-transparent hover:bg-white/5'
            )}
        >
            {/* Drag Handle */}
            <div
                {...attributes}
                {...listeners}
                className="cursor-move text-white/20 hover:text-white/50 p-1 transition-colors"
            >
                <GripVertical className="w-4 h-4" />
            </div>

            {/* Question Number Badge */}
            <div className={clsx(
                "flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold shrink-0",
                isActive ? 'bg-violet-500 text-white' : 'bg-white/10 text-white/60'
            )}>
                {index + 1}
            </div>

            {/* Content Click Area */}
            <div onClick={onClick} className="flex-1 min-w-0 cursor-pointer">
                <div className={clsx(
                    "text-sm font-semibold truncate",
                    isActive ? 'text-white' : 'text-white/70'
                )}>
                    {question.text || (
                        <span className="flex items-center gap-1 text-white/40">
                            <HelpCircle className="w-3 h-3" />
                            Untitled question
                        </span>
                    )}
                </div>
                <div className="mt-1.5 flex gap-2">
                    <span className={clsx(
                        "text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wide",
                        isActive ? 'bg-violet-500/30 text-violet-300' : 'bg-white/10 text-white/40'
                    )}>
                        {TYPE_LABELS[question.type] || question.type}
                    </span>
                    <span className={clsx(
                        "text-[10px] px-2 py-0.5 rounded-full font-bold",
                        isActive ? 'bg-white/10 text-white/70' : 'bg-white/5 text-white/30'
                    )}>
                        {question.time_limit}s
                    </span>
                </div>
            </div>
        </div>
    );
}
