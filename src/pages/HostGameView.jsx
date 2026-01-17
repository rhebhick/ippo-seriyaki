import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import Leaderboard from '../components/Leaderboard';
import ShareButton from '../components/ShareButton';
import { ArrowLeft, Copy } from 'lucide-react';
import { doc, getDoc, collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

const HostGameView = () => {
    const { gameId } = useParams();
    const navigate = useNavigate();
    // const { hostedGames } = useGame(); // No longer used directly
    const [game, setGame] = useState(null);
    const [participants, setParticipants] = useState([]);

    // Fetch Game Metadata
    useEffect(() => {
        const fetchGame = async () => {
            try {
                const d = await getDoc(doc(db, "competitions", gameId));
                if (d.exists()) {
                    setGame({ id: d.id, ...d.data() });
                } else {
                    alert("Game not found!");
                    navigate('/host');
                }
            } catch (e) {
                console.error(e);
            }
        };
        fetchGame();
    }, [gameId, navigate]);

    // Real-time Participants Listener
    useEffect(() => {
        const unsub = onSnapshot(collection(db, "competitions", gameId, "participants"), (snapshot) => {
            const pList = snapshot.docs.map(d => ({ participantId: d.id, ...d.data() }));
            setParticipants(pList);
        });
        return () => unsub();
    }, [gameId]);

    if (!game) return <div>Loading...</div>;

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
            <button onClick={() => navigate('/host')} className="flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-white mb-6 p-2 rounded-lg hover:bg-white/5">
                <ArrowLeft size={20} /> Back to Dashboard
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-2xl p-6 md:p-8 backdrop-blur-xl">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold mb-2">{game.hostName}</h1>
                                <span className="bg-white/10 px-3 py-1 rounded-full text-xs font-mono select-all inline-block">{game.id}</span>
                            </div>
                            <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                                <span className={`text-xl font-bold ${game.type === 'debug' ? 'text-cyan-400' : 'text-pink-400'}`}>
                                    {game.type?.toUpperCase()} MODE
                                </span>
                                <ShareButton gameId={game.id} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-2xl p-8">
                        <h2 className="text-2xl font-bold mb-4">Questions Preview</h2>
                        <div className="space-y-4">
                            {game.questions.map((q, i) => (
                                <div key={i} className="p-4 bg-black/20 rounded-xl">
                                    <span className="text-[var(--color-accent-primary)] font-bold mr-2">Q{i + 1}</span>
                                    <span className="font-medium">{q.questionText || q.instructions}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div>
                    <Leaderboard participants={participants} />
                </div>
            </div>
        </div>
    );
};

export default HostGameView;
