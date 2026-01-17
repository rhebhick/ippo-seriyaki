import React, { useState } from 'react';
import { Share2, Check } from 'lucide-react';

const ShareButton = ({ gameId }) => {
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        const url = `${window.location.origin}/join?gameId=${gameId}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy!', err);
        }
    };

    return (
        <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all font-bold text-sm md:text-base border border-white/5 active:scale-95"
        >
            {copied ? <Check size={18} className="text-green-400" /> : <Share2 size={18} />}
            {copied ? 'Copied Link!' : 'Share Join Link'}
        </button>
    );
};

export default ShareButton;
