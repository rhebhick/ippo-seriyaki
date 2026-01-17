import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Medal, Crown } from 'lucide-react';

const Leaderboard = ({ participants }) => {
    // Sort by score (desc)
    const sorted = [...participants].sort((a, b) => b.score - a.score);

    return (
        <div className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Trophy className="text-yellow-400" /> Live Leaderboard
            </h3>
            <div className="space-y-2">
                <AnimatePresence>
                    {sorted.map((p, index) => (
                        <motion.div
                            key={p.participantId || index}
                            layout
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`
                        flex items-center justify-between p-3 rounded-xl 
                        ${index === 0 ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30' : 'bg-white/5'}
                    `}
                        >
                            <div className="flex items-center gap-3">
                                <span className={`font-bold font-mono w-6 text-center ${index === 0 ? 'text-yellow-400' : 'text-[var(--color-text-secondary)]'}`}>
                                    {index === 0 ? <Crown size={16} /> : index + 1}
                                </span>
                                <span className="font-medium truncate max-w-[120px]">{p.name}</span>
                            </div>
                            <span className="font-bold text-[var(--color-accent-primary)]">{p.score} pts</span>
                        </motion.div>
                    ))}
                    {sorted.length === 0 && (
                        <p className="text-center text-[var(--color-text-muted)] py-4">Waiting for players...</p>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Leaderboard;
