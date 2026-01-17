import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Terminal, Gamepad2, ChevronRight, Zap } from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] w-full text-center">
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="max-w-4xl mx-auto px-4"
            >
                <motion.div variants={itemVariants} className="mb-6 flex justify-center">
                    <div className="p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-xl shadow-2xl">
                        <Terminal size={48} className="text-[var(--color-accent-primary)]" />
                    </div>
                </motion.div>

                <motion.h1
                    variants={itemVariants}
                    className="text-6xl md:text-8xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 drop-shadow-sm"
                    style={{ lineHeight: 1.1 }}
                >
                    IPPO SERIYAKI THARA
                </motion.h1>

                <motion.p
                    variants={itemVariants}
                    className="text-xl md:text-2xl text-[var(--color-text-secondary)] mb-12 max-w-2xl mx-auto"
                >
                    The Ultimate <span className="text-[var(--color-text-primary)] font-semibold">Debugging & Quiz</span> Battleground.
                    <br />Compete live, debug faster, and claim victory.
                </motion.p>

                <motion.div
                    variants={itemVariants}
                    className="flex flex-col md:flex-row gap-6 justify-center items-center w-full"
                >
                    <button
                        onClick={() => navigate('/host')}
                        className="group relative px-8 py-4 bg-[var(--color-accent-primary)] text-white rounded-xl font-bold text-lg overflow-hidden shadow-lg shadow-purple-500/25 hover:shadow-purple-500/50 hover:scale-105 transition-all w-full md:w-auto"
                    >
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        <div className="relative flex items-center justify-center gap-2">
                            <Zap size={20} /> Host A Competition
                        </div>
                    </button>

                    <button
                        onClick={() => navigate('/join')}
                        className="group px-8 py-4 bg-[var(--color-bg-secondary)] border border-[var(--color-accent-secondary)] text-[var(--color-accent-secondary)] rounded-xl font-bold text-lg hover:bg-[var(--color-accent-secondary)] hover:text-white hover:shadow-lg hover:shadow-pink-500/25 hover:scale-105 transition-all w-full md:w-auto"
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Gamepad2 size={20} /> Join Game
                        </div>
                    </button>
                </motion.div>
            </motion.div>

            {/* Decorative Elements */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            </div>
        </div>
    );
};

export default LandingPage;
