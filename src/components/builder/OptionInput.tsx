import { clsx } from "clsx";
import { Check, Trash2 } from "lucide-react";
import { QuestionOption } from "@/types/game";

interface OptionInputProps {
    option: QuestionOption;
    index: number;
    onChange: (id: string, updates: Partial<QuestionOption>) => void;
    onDelete?: (id: string) => void;
    canDelete?: boolean;
    isPoll?: boolean;
}

const OPTION_STYLES = [
    { bg: "from-red-500 to-red-600", shape: "▲" },
    { bg: "from-blue-500 to-blue-600", shape: "◆" },
    { bg: "from-yellow-500 to-yellow-600", shape: "●" },
    { bg: "from-green-500 to-green-600", shape: "■" },
];

export function OptionInput({
    option,
    index,
    onChange,
    onDelete,
    canDelete,
    isPoll,
}: OptionInputProps) {
    const style = OPTION_STYLES[index % OPTION_STYLES.length];

    return (
        <div className="group relative">
            <div
                className={clsx(
                    "flex items-center gap-4 rounded-2xl p-4 transition-all",
                    `bg-gradient-to-br ${style.bg}`,
                    "shadow-lg hover:shadow-xl hover:-translate-y-1"
                )}
            >
                {/* Shape indicator */}
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-black/20 text-white text-2xl">
                    {style.shape}
                </div>

                {/* Input */}
                <input
                    type="text"
                    value={option.text}
                    onChange={(e) => onChange(option.id, { text: e.target.value })}
                    placeholder={`Add answer ${index + 1}`}
                    className="flex-1 bg-transparent text-white placeholder:text-white/50 font-bold text-lg focus:outline-none"
                />

                {/* Correct marker (for non-poll questions) */}
                {!isPoll && (
                    <button
                        onClick={() => onChange(option.id, { isCorrect: !option.isCorrect })}
                        className={clsx(
                            "flex h-10 w-10 items-center justify-center rounded-full transition-all border-2",
                            option.isCorrect
                                ? "bg-green-500 text-white border-green-500 scale-110 shadow-lg ring-2 ring-white"
                                : "bg-black/40 border-white/50 text-white/50 hover:bg-black/60 hover:text-white hover:border-white hover:scale-105"
                        )}
                        title={option.isCorrect ? "Correct Answer" : "Mark as Correct"}
                    >
                        <Check className="w-6 h-6" strokeWidth={4} />
                    </button>
                )}

                {/* Delete button */}
                {canDelete && onDelete && (
                    <button
                        onClick={() => onDelete(option.id)}
                        className="absolute -right-3 -top-3 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-600"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
