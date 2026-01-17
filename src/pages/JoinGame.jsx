
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';

const JoinGame = () => {
    const [searchParams] = useSearchParams();
    const [gameId, setGameId] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');

    const { joinCompetition } = useGame();
    const navigate = useNavigate();

    useEffect(() => {
        const idFromUrl = searchParams.get('gameId');
        if (idFromUrl) {
            setGameId(idFromUrl);
        }
    }, [searchParams]);

    const handleJoin = (e) => {
        e.preventDefault();
        if (!gameId || !name) return;

        try {
            const session = joinCompetition(gameId, name, 'default');
            navigate(`/ arena / ${gameId} `);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh]">
            <div className="w-full max-w-md p-8 rounded-2xl bg-[var(--glass-bg)] border border-[var(--glass-border)] backdrop-blur-md shadow-2xl">
                <h2 className="text-3xl font-bold mb-6 text-center">Join Competition</h2>
                {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 text-red-200 rounded-lg text-sm">{error}</div>}

                <form onSubmit={handleJoin} className="flex flex-col gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-2 text-[var(--color-text-secondary)]">Competition ID</label>
                        <input
                            type="text"
                            value={gameId}
                            onChange={e => setGameId(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 focus:border-[var(--color-accent-primary)] focus:outline-none transition-colors"
                            placeholder="Enter Game ID"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 text-[var(--color-text-secondary)]">Your Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 focus:border-[var(--color-accent-primary)] focus:outline-none transition-colors"
                            placeholder="Enter your name"
                        />
                    </div>
                    <button type="submit" className="mt-4 w-full py-4 rounded-xl bg-[var(--color-accent-primary)] font-bold text-white hover:opacity-90 transition-opacity">
                        Enter Arena
                    </button>
                </form>
            </div>
        </div>
    );
};

export default JoinGame;
