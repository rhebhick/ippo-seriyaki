import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import CompetitionCreator from '../components/CompetitionCreator';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const HostDashboard = () => {
    const { hostedGameIds } = useGame(); // Changed from hostedGames
    const [gamesData, setGamesData] = useState([]);
    const [showCreator, setShowCreator] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchGames = async () => {
            if (!hostedGameIds || hostedGameIds.length === 0) return;

            const promises = hostedGameIds.map(async (id) => {
                try {
                    const d = await getDoc(doc(db, "competitions", id));
                    if (d.exists()) return { id, ...d.data() };
                    return null;
                } catch (e) {
                    return null;
                }
            });

            const results = await Promise.all(promises);
            setGamesData(results.filter(g => g !== null));
        };

        fetchGames();
    }, [hostedGameIds]);

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold mb-8 flex items-center gap-4">
                Host Dashboard <span className="text-sm font-normal px-3 py-1 bg-white/10 rounded-full text-[var(--color-text-secondary)]">Beta</span>
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Create New Card */}
                <div
                    onClick={() => setShowCreator(true)}
                    className="p-6 rounded-2xl bg-[var(--glass-bg)] border border-[var(--glass-border)] flex flex-col items-center justify-center min-h-[200px] cursor-pointer hover:bg-white/5 transition-all group hover:scale-[1.02] shadow-xl"
                >
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-purple-500/30">
                        <span className="text-4xl font-light text-white">+</span>
                    </div>
                    <span className="text-xl font-semibold">Create New Competition</span>
                    <span className="text-sm text-[var(--color-text-muted)] mt-2">AI-Powered Quiz or Debugging</span>
                </div>

                {/* Existing Games List */}
                {gamesData.map(game => (
                    <div key={game.id} className="p-6 rounded-2xl bg-[var(--glass-bg)] border border-[var(--glass-border)] hover:border-[var(--color-accent-primary)] transition-colors relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 bg-white/5 rounded-bl-xl text-xs font-mono text-[var(--color-text-muted)]">
                            {game.passkey ? 'LOCKED' : 'PUBLIC'}
                        </div>
                        <h3 className="text-2xl font-bold mb-2 truncate">{game.hostName}</h3>
                        <div className="flex flex-wrap gap-2 text-xs font-bold mb-4">
                            <span className={`px-2 py-1 rounded-md ${game.type === 'debug' ? 'bg-cyan-900/50 text-cyan-200' : 'bg-pink-900/50 text-pink-200'}`}>
                                {game.type?.toUpperCase()}
                            </span>
                            <span className="px-2 py-1 rounded-md bg-white/10 text-[var(--color-text-secondary)]">
                                {game.questions?.length || 0} Qs
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-sm text-[var(--color-text-secondary)] mt-auto pt-4 border-t border-white/5">
                            <span>Live Players</span>
                            <button
                                onClick={() => navigate(`/host/${game.id}`)}
                                className="text-[var(--color-accent-primary)] hover:text-white transition-colors font-bold"
                            >
                                Manage View &rarr;
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {showCreator && <CompetitionCreator onClose={() => setShowCreator(false)} />}
        </div>
    );
};

export default HostDashboard;
