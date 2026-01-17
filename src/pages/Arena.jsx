import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext'; // uses Firestore now
import AntiCheatGuard from '../components/AntiCheatGuard';
import CodeEditor from '../components/CodeEditor';
import QuizCard from '../components/QuizCard';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, Flag, Trophy } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const Arena = () => {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const { activeSession, updateScore, setActiveSession, advanceQuestion } = useGame();

    // Local state for the game instance
    const [game, setGame] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [codeAnswer, setCodeAnswer] = useState('');
    const [feedback, setFeedback] = useState(null); // 'correct' | 'incorrect' | 'skipped'
    const [isFinished, setIsFinished] = useState(false);

    useEffect(() => {
        const fetchGame = async () => {
            try {
                const d = await getDoc(doc(db, "competitions", gameId));
                if (d.exists()) {
                    setGame({ id: d.id, ...d.data() });
                } else {
                    alert("Game not found!");
                    navigate('/');
                }
            } catch (e) {
                console.error(e);
            }
        };
        fetchGame();
    }, [gameId, navigate]);

    useEffect(() => {
        if (game && activeSession) {
            const qIndex = activeSession.currentQuestionIndex || 0;
            if (qIndex >= game.questions.length) {
                setIsFinished(true);
            } else {
                const q = game.questions[qIndex];
                setCurrentQuestion(q);
                // Pre-fill code if debug mode
                if (q.type === 'debug') {
                    setCodeAnswer(q.code);
                }
            }
        }
    }, [game, activeSession]);

    const handleNext = () => {
        setFeedback(null);
        advanceQuestion(); // Updates Firestore and local state
    };

    const handleSubmit = () => {
        if (!currentQuestion) return;

        let isCorrect = false;

        if (currentQuestion.type === 'quiz') {
            // Logic handled in handleOptionSelect, effectively immediate submission for quiz usually
            // But let's assume we called this manually or unify it.
        } else {
            // Debug mode
            // Simple string matching or basic 'includes' check for the fix
            // In a real app, we'd run the code safely. 
            // Here, we compare against expected answer strictly or leniently.
            if (codeAnswer.includes(currentQuestion.answer) || codeAnswer.trim() === currentQuestion.answer.trim()) {
                isCorrect = true;
            }
        }

        if (isCorrect) {
            updateScore(100);
            setFeedback('correct');
        } else {
            setFeedback('incorrect');
        }

        // Auto advance after short delay
        setTimeout(handleNext, 1500);
    };

    const handleOptionSelect = (option) => {
        if (feedback) return; // Prevent double answer

        const isCorrect = option === currentQuestion.correct; // Assuming correct is the string value
        if (isCorrect) {
            updateScore(50);
            setFeedback('correct');
        } else {
            setFeedback('incorrect');
        }
        setTimeout(handleNext, 1500);
    };

    const handleCheat = (reason) => {
        if (isFinished || feedback) return;

        console.warn(`Cheating detected: ${reason}`);
        setFeedback('skipped');
        // Penalty? or just skip. User requested "question will be skipped".
        setTimeout(handleNext, 2000);
    };

    if (!game || !activeSession) return <div className="p-8 text-center">Loading Arena...</div>;

    if (isFinished) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-8 rounded-2xl bg-[var(--glass-bg)] border border-[var(--glass-border)] shadow-2xl"
                >
                    <Trophy size={64} className="text-yellow-400 mx-auto mb-4" />
                    <h1 className="text-4xl font-bold mb-2">Competition Complete!</h1>
                    <p className="text-2xl text-[var(--color-text-secondary)]">Your Score</p>
                    <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mt-2">
                        {activeSession.score}
                    </div>
                    <button onClick={() => navigate('/')} className="mt-8 px-6 py-3 bg-white/10 rounded-xl hover:bg-white/20">
                        Back to Home
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-8">
            <AntiCheatGuard isActive={!isFinished && !feedback} onCheatDetected={handleCheat} />

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-xl font-bold">{game.hostName}</h2>
                    <span className="text-sm text-[var(--color-text-secondary)]">
                        Question {(activeSession.currentQuestionIndex || 0) + 1} / {game.questions.length}
                    </span>
                </div>
                <div className="px-4 py-2 bg-white/5 rounded-lg border border-white/10 font-mono text-[var(--color-accent-primary)] font-bold">
                    Score: {activeSession.score}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {feedback ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`
                            p-6 rounded-xl text-center font-bold text-2xl mb-8
                            ${feedback === 'correct' ? 'bg-green-500/20 text-green-400 border border-green-500/50' :
                                feedback === 'skipped' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50' :
                                    'bg-red-500/20 text-red-400 border border-red-500/50'}
                        `}
                    >
                        {feedback === 'correct' && <div className="flex items-center justify-center gap-2"><CheckCircle /> Correct! (+50 pts)</div>}
                        {feedback === 'incorrect' && <div className="flex items-center justify-center gap-2"><AlertTriangle /> Incorrect</div>}
                        {feedback === 'skipped' && <div className="flex items-center justify-center gap-2"><Flag /> Anti-Cheat: Question Skipped!</div>}
                    </motion.div>
                ) : (
                    <div className="relative">
                        {currentQuestion && currentQuestion.type === 'quiz' ? (
                            <QuizCard
                                question={currentQuestion}
                                onSelectOption={handleOptionSelect}
                                selectedOption={null}
                            />
                        ) : (
                            <div className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-2xl overflow-hidden">
                                <div className="p-4 bg-white/5 border-b border-white/5">
                                    <h3 className="font-bold mb-2">Debug Challenge</h3>
                                    <p className="text-sm opacity-80">{currentQuestion?.instructions || "Fix the bug in the code below:"}</p>
                                </div>
                                <CodeEditor
                                    code={codeAnswer}
                                    onChange={setCodeAnswer}
                                    language={currentQuestion?.language || 'javascript'}
                                />
                                <div className="p-4 border-t border-white/5 flex justify-end">
                                    <button
                                        onClick={handleSubmit}
                                        className="px-6 py-2 bg-[var(--color-accent-primary)] hover:opacity-90 rounded-lg text-white font-bold"
                                    >
                                        Submit Fix
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Arena;
