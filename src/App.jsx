import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import LandingPage from './pages/LandingPage';
import HostDashboard from './pages/HostDashboard';
import HostGameView from './pages/HostGameView';
import JoinGame from './pages/JoinGame';
import Arena from './pages/Arena';

function App() {
    return (
        <GameProvider>
            <div className="app-container min-h-screen">
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/host" element={<HostDashboard />} />
                    <Route path="/host/:gameId" element={<HostGameView />} />
                    <Route path="/join" element={<JoinGame />} />
                    <Route path="/arena/:gameId" element={<Arena />} />
                </Routes>
            </div>
        </GameProvider>
    )
}

export default App
