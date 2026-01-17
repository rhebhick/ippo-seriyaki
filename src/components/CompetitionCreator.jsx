import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { generateQuestions } from '../services/ai';
import { Plus, Sparkles, X, Save, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

const CompetitionCreator = ({ onClose }) => {
    const { createCompetition } = useGame();

    const [formData, setFormData] = useState({
        hostName: '',
        passkey: '',
        type: 'quiz', // 'quiz' or 'debug'
        apiKey: '',
    });

    const [questions, setQuestions] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationTopic, setGenerationTopic] = useState('');

    // Manual Question State
    const [newQuestion, setNewQuestion] = useState({
        text: '',
        options: ['', '', '', ''],
        correct: '',
        code: '',
        language: 'javascript'
    });

    const handleCreate = () => {
        if (!formData.hostName || questions.length === 0) {
            alert("Please provide a name and at least one question.");
            return;
        }
        createCompetition({
            ...formData,
            questions
        });
        onClose();
    };

    const handleGenerateAI = async () => {
        if (!formData.apiKey) {
            alert("Please enter a Google Gemini API Key first.");
            return;
        }
        if (!generationTopic) return;

        setIsGenerating(true);
        try {
            const generated = await generateQuestions(formData.apiKey, generationTopic, 3, formData.type);
            setQuestions([...questions, ...generated]);
        } catch (e) {
            alert(e.message);
        } finally {
            setIsGenerating(false);
        }
    };

    const addManualQuestion = () => {
        const qId = crypto.randomUUID();
        if (formData.type === 'quiz') {
            setQuestions([...questions, { ...newQuestion, id: qId, type: 'quiz' }]);
        } else {
            setQuestions([...questions, {
                id: qId,
                type: 'debug',
                code: newQuestion.code,
                language: newQuestion.language,
                answer: newQuestion.correct, // re-using correct field for answer
                instructions: newQuestion.text
            }]);
        }
        // Reset
        setNewQuestion({ text: '', options: ['', '', '', ''], correct: '', code: '', language: 'javascript' });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-full max-w-4xl bg-[var(--color-bg-secondary)] border border-[var(--glass-border)] rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-[var(--color-text-secondary)] hover:text-white">
                    <X />
                </button>

                <h2 className="text-3xl font-bold mb-6">Create Details</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="space-y-4">
                        <input
                            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 focus:border-[var(--color-accent-primary)] outline-none"
                            placeholder="Competition Name"
                            value={formData.hostName}
                            onChange={e => setFormData({ ...formData, hostName: e.target.value })}
                        />
                        <input
                            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 focus:border-[var(--color-accent-primary)] outline-none"
                            placeholder="Passkey (Optional)"
                            value={formData.passkey}
                            onChange={e => setFormData({ ...formData, passkey: e.target.value })}
                        />
                        <select
                            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 outline-none"
                            value={formData.type}
                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                        >
                            <option value="quiz">Ordinary Quiz Mode</option>
                            <option value="debug">Debugging Competition Mode</option>
                        </select>
                    </div>

                    <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-xl border border-white/5">
                        <h3 className="font-bold flex items-center gap-2 mb-3">
                            <Sparkles className="text-[var(--color-accent-tertiary)]" size={18} />
                            AI Generator (Gemini)
                        </h3>
                        <input
                            className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm mb-2"
                            placeholder="Paste Gemini API Key"
                            type="password"
                            value={formData.apiKey}
                            onChange={e => setFormData({ ...formData, apiKey: e.target.value })}
                        />
                        <div className="flex gap-2">
                            <input
                                className="flex-1 bg-black/20 border border-white/10 rounded-lg p-2 text-sm"
                                placeholder={`Topic for ${formData.type}...`}
                                value={generationTopic}
                                onChange={e => setGenerationTopic(e.target.value)}
                            />
                            <button
                                onClick={handleGenerateAI}
                                disabled={isGenerating}
                                className="bg-[var(--color-accent-tertiary)] text-black px-4 py-2 rounded-lg font-bold text-sm hover:opacity-90 disabled:opacity-50"
                            >
                                {isGenerating ? '...' : 'Generate'}
                            </button>
                        </div>
                    </div>
                </div>

                <hr className="border-white/10 mb-6" />

                <div className="mb-6">
                    <h3 className="text-xl font-bold mb-4">Questions ({questions.length})</h3>

                    {/* Add Manually Form */}
                    <div className="bg-white/5 p-4 rounded-xl mb-4 border border-white/5">
                        <h4 className="text-sm font-semibold mb-2 text-[var(--color-text-muted)]">Add Manually</h4>

                        {formData.type === 'quiz' ? (
                            <div className="space-y-2">
                                <input
                                    className="w-full bg-black/20 rounded-lg p-2"
                                    placeholder="Question Text"
                                    value={newQuestion.text}
                                    onChange={e => setNewQuestion({ ...newQuestion, text: e.target.value })}
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    {newQuestion.options.map((opt, i) => (
                                        <input
                                            key={i}
                                            className="bg-black/20 rounded-lg p-2 text-sm"
                                            placeholder={`Option ${i + 1}`}
                                            value={opt}
                                            onChange={e => {
                                                const newOpts = [...newQuestion.options];
                                                newOpts[i] = e.target.value;
                                                setNewQuestion({ ...newQuestion, options: newOpts });
                                            }}
                                        />
                                    ))}
                                </div>
                                <input
                                    className="w-full bg-black/20 rounded-lg p-2"
                                    placeholder="Correct Answer (must match one option)"
                                    value={newQuestion.correct}
                                    onChange={e => setNewQuestion({ ...newQuestion, correct: e.target.value })}
                                />
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <input
                                    className="w-full bg-black/20 rounded-lg p-2"
                                    placeholder="Instructions / Problem Description"
                                    value={newQuestion.text}
                                    onChange={e => setNewQuestion({ ...newQuestion, text: e.target.value })}
                                />
                                <select
                                    className="bg-black/20 rounded-lg p-2 text-sm w-full"
                                    value={newQuestion.language}
                                    onChange={e => setNewQuestion({ ...newQuestion, language: e.target.value })}
                                >
                                    <option value="javascript">JavaScript</option>
                                    <option value="python">Python</option>
                                    <option value="java">Java</option>
                                    <option value="c">C</option>
                                </select>
                                <textarea
                                    className="w-full bg-black/20 rounded-lg p-2 font-mono text-xs h-24"
                                    placeholder="Paste Buggy Code Here..."
                                    value={newQuestion.code}
                                    onChange={e => setNewQuestion({ ...newQuestion, code: e.target.value })}
                                />
                                <input
                                    className="w-full bg-black/20 rounded-lg p-2"
                                    placeholder="Expected Output / Answer"
                                    value={newQuestion.correct}
                                    onChange={e => setNewQuestion({ ...newQuestion, correct: e.target.value })}
                                />
                            </div>
                        )}

                        <button
                            onClick={addManualQuestion}
                            className="mt-3 w-full border border-dashed border-[var(--color-text-secondary)] py-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                        >
                            <Plus size={16} /> Add Question
                        </button>
                    </div>

                    {/* List */}
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {questions.map((q, idx) => (
                            <div key={q.id || idx} className="bg-black/40 p-3 rounded-lg flex justify-between items-start">
                                <div>
                                    <span className="text-xs text-[var(--color-accent-primary)] font-mono">Q{idx + 1}</span>
                                    <p className="text-sm font-medium line-clamp-1">{q.questionText || q.instructions}</p>
                                    <p className="text-xs text-[var(--color-text-muted)] mt-1">
                                        {q.type === 'debug' ? `Language: ${q.language}` : `Answer: ${q.correct}`}
                                    </p>
                                </div>
                                <button onClick={() => setQuestions(questions.filter((_, i) => i !== idx))} className="text-[var(--color-error)] hover:bg-white/10 p-1 rounded">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <button
                    onClick={handleCreate}
                    className="w-full py-4 bg-[var(--color-accent-primary)] rounded-xl font-bold text-white hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                    <Save size={20} /> Create Competition
                </button>

            </motion.div>
        </div>
    );
};

export default CompetitionCreator;
