import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import {
    collection, addDoc, doc, onSnapshot, updateDoc,
    serverTimestamp, arrayUnion, increment
} from 'firebase/firestore';

const GameContext = createContext(null);

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) throw new Error('useGame must be used within a GameProvider');
    return context;
};

export const GameProvider = ({ children }) => {
    // Host State: List of games created by this user (stored in localStorage for convenience, 
    // but the games themselves live in Firestore)
    const [hostedGameIds, setHostedGameIds] = useState(() => {
        const saved = localStorage.getItem('ippo_host_game_ids');
        return saved ? JSON.parse(saved) : [];
    });

    // Real-time listener for "My Hosted Games"
    const [hostedGames, setHostedGames] = useState([]);

    // Participant State
    const [activeSession, setActiveSession] = useState(() => {
        const saved = localStorage.getItem('ippo_participant_session');
        return saved ? JSON.parse(saved) : null;
    });

    // ========== HOST LOGIC ==========

    // Create Competition in Firestore
    const createCompetition = async (competitionData) => {
        try {
            const docRef = await addDoc(collection(db, "competitions"), {
                ...competitionData,
                status: 'active',
                createdAt: serverTimestamp(),
                participantsCount: 0
            });

            // Save ID locally so I remember I'm the host
            const newIds = [...hostedGameIds, docRef.id];
            setHostedGameIds(newIds);
            localStorage.setItem('ippo_host_game_ids', JSON.stringify(newIds));

            return docRef.id;
        } catch (e) {
            console.error("Error creating game:", e);
            throw e;
        }
    };

    // Sync Hosted Games (Real-time)
    useEffect(() => {
        if (hostedGameIds.length === 0) return;

        // In a real app, query where hostId == auth.uid. 
        // Here we just fetch the docs we know we created.
        // For simplicity, we won't listen to ALL of them in real-time array, 
        // but HostDashboard typically just needs static list + maybe status.
        // Let's just store the IDs. The HostGameView will attach the real listener.
        const games = hostedGameIds.map(id => ({ id, hostName: 'Loading...', type: '...', questions: [], participants: [] }));
        setHostedGames(games);
        // Note: The original HostDashboard used 'hostedGames' directly. 
        // To minimize refactor, we might want to fetch them.
        // But for V1 Firebase, let's allow HostDashboard to just show IDs or lightweight data?
        // Actually, let's keep it simple: HostDashboard will assume basic data is there or fetch it.
        // For this demo, we'll "fake" the list in HostDashboard by manually creating objects 
        // or better: let's NOT show full details in dashboard, only in GameView.
        // OR: We attach simple listeners for each.

    }, [hostedGameIds]);


    // ========== PARTICIPANT LOGIC ==========

    const joinCompetition = async (gameId, participantName, language) => {
        // 1. Create a participant sub-document
        // Using a sub-collection 'participants' under the game
        const partRef = await addDoc(collection(db, "competitions", gameId, "participants"), {
            name: participantName,
            score: 0,
            language,
            currentQuestionIndex: 0,
            joinedAt: serverTimestamp()
        });

        // 2. Increment global counter (optional, for optimization)
        // await updateDoc(doc(db, "competitions", gameId), { participantsCount: increment(1) });

        const session = {
            gameId,
            participantId: partRef.id,
            name: participantName,
            score: 0,
            currentQuestionIndex: 0
        };
        setActiveSession(session);
        localStorage.setItem('ippo_participant_session', JSON.stringify(session));
        return session;
    };

    const updateScore = async (points) => {
        if (!activeSession) return;

        const { gameId, participantId } = activeSession;

        // Update local state for immediate feedback
        const nextScore = activeSession.score + points;
        const nextQ = activeSession.currentQuestionIndex; // updated via handleNext usually? 

        // Update Local
        setActiveSession(prev => ({ ...prev, score: nextScore }));

        // Update Firestore
        // Note: We should update 'currentQuestionIndex' separately or together
        const partRef = doc(db, "competitions", gameId, "participants", participantId);
        await updateDoc(partRef, {
            score: increment(points)
        });
    };

    const advanceQuestion = async () => {
        if (!activeSession) return;
        const { gameId, participantId } = activeSession;
        const nextIndex = activeSession.currentQuestionIndex + 1;

        setActiveSession(prev => ({ ...prev, currentQuestionIndex: nextIndex }));
        localStorage.setItem('ippo_participant_session', JSON.stringify({ ...activeSession, currentQuestionIndex: nextIndex }));

        const partRef = doc(db, "competitions", gameId, "participants", participantId);
        await updateDoc(partRef, {
            currentQuestionIndex: nextIndex
        });
    };

    return (
        <GameContext.Provider value={{
            hostedGames,
            hostedGameIds, // Expose IDs for HostDashboard to iterate
            activeSession,
            setActiveSession,
            createCompetition,
            joinCompetition,
            updateScore,
            advanceQuestion
        }}>
            {children}
        </GameContext.Provider>
    );
};
