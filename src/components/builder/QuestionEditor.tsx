import { Question, QuestionType, QuestionOption } from "@/types/game";
import { OptionInput } from "./OptionInput";
import { Clock, Image as ImageIcon, Trash2, Zap } from "lucide-react";

interface QuestionEditorProps {
    question: Question;
    onChange: (updates: Partial<Question>) => void;
    onDelete: () => void;
}

export function QuestionEditor({ question, onChange, onDelete }: QuestionEditorProps) {
    const updateOption = (id: string, updates: Partial<QuestionOption>) => {
        const newOptions = question.options.map((opt) =>
            opt.id === id ? { ...opt, ...updates } : opt
        );
        onChange({ options: newOptions });
    };

    return (
        <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
            {/* Question Card */}
            <div className="card-glass p-6">
                <div className="flex items-start gap-6">
                    {/* Question Text */}
                    <textarea
                        value={question.text}
                        onChange={(e) => onChange({ text: e.target.value })}
                        placeholder="Start typing your question..."
                        className="flex-1 resize-none bg-white/5 p-5 rounded-xl text-2xl font-bold text-center text-white placeholder:text-white/30 border-2 border-transparent focus:border-violet-500/50 outline-none transition-colors"
                        rows={2}
                    />

                    {/* Settings Panel */}
                    <div className="flex flex-col gap-3 w-52 shrink-0">
                        {/* Question Type */}
                        <div className="bg-white/5 rounded-xl p-1">
                            <select
                                value={question.type}
                                onChange={(e) => onChange({ type: e.target.value as QuestionType })}
                                className="w-full p-3 rounded-lg bg-transparent text-white font-semibold outline-none cursor-pointer"
                            >
                                <option value="mcq" className="bg-zinc-900">Multiple Choice</option>
                                <option value="tf" className="bg-zinc-900">True / False</option>
                                <option value="poll" className="bg-zinc-900">Poll</option>
                            </select>
                        </div>

                        {/* Time Limit */}
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                            <Clock className="w-5 h-5 text-violet-400" />
                            <select
                                value={question.time_limit}
                                onChange={(e) => onChange({ time_limit: Number(e.target.value) })}
                                className="bg-transparent text-white font-semibold outline-none flex-1 cursor-pointer"
                            >
                                <option value={10} className="bg-zinc-900">10 seconds</option>
                                <option value={20} className="bg-zinc-900">20 seconds</option>
                                <option value={30} className="bg-zinc-900">30 seconds</option>
                                <option value={60} className="bg-zinc-900">60 seconds</option>
                            </select>
                        </div>

                        {/* Points */}
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                            <Zap className="w-5 h-5 text-yellow-400" />
                            <select
                                value={question.points}
                                onChange={(e) => onChange({ points: Number(e.target.value) })}
                                className="bg-transparent text-white font-semibold outline-none flex-1 cursor-pointer"
                            >
                                <option value={0} className="bg-zinc-900">0 points</option>
                                <option value={1000} className="bg-zinc-900">1000 pts</option>
                                <option value={2000} className="bg-zinc-900">2000 pts</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Media Placeholder */}
                <div className="mt-6 w-full aspect-video bg-white/5 rounded-xl flex items-center justify-center border-2 border-dashed border-white/10 text-white/30 gap-3 cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all">
                    <ImageIcon className="w-8 h-8" />
                    <span className="font-medium">Click to add media</span>
                </div>
            </div>

            {/* Answer Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {question.options.map((option, idx) => (
                    <OptionInput
                        key={option.id}
                        option={option}
                        index={idx}
                        onChange={updateOption}
                        isPoll={question.type === 'poll'}
                    />
                ))}
            </div>

            {/* Delete Button */}
            <div className="flex justify-end pt-4">
                <button
                    onClick={onDelete}
                    className="flex items-center gap-2 text-red-400 hover:text-red-300 font-medium px-4 py-2 rounded-xl hover:bg-red-500/10 transition-colors"
                >
                    <Trash2 className="w-4 h-4" />
                    Delete Question
                </button>
            </div>
        </div>
    );
}
