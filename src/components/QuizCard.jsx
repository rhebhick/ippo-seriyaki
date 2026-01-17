import React from 'react';
import { motion } from 'framer-motion';

const QuizCard = ({ question, onSelectOption, selectedOption }) => {
    return (
        <div className="w-full max-w-2xl mx-auto">
            <motion.div
                key={question.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-2xl p-8 shadow-2xl"
            >
                <h3 className="text-2xl font-bold mb-6">{question.questionText}</h3>

                <div className="grid grid-cols-1 gap-4">
                    {question.options.map((option, index) => (
                        <button
                            key={index}
                            onClick={() => onSelectOption(option)}
                            className={`
                        p-4 rounded-xl text-left transition-all border
                        ${selectedOption === option
                                    ? 'bg-[var(--color-accent-primary)] border-[var(--color-accent-primary)] text-white shadow-lg shadow-purple-500/30'
                                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'}
                    `}
                        >
                            <span className="font-bold mr-3 opacity-50">{['A', 'B', 'C', 'D'][index]}.</span>
                            {option}
                        </button>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default QuizCard;
