import React, { useState } from 'react';
import { useAppContext } from '../contexts/AppContext';
import DMToolModal from './DMToolModal';

interface DMInputProps {
    conversationId: string;
}

const ToolsIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.13,5.12L18.88,8.87M3,17.25V21H6.75L17.81,9.94L14.06,6.19L3,17.25Z" />
    </svg>
);

export default function DMInput({ conversationId }: DMInputProps) {
    const { currentUser, store } = useAppContext();
    const [content, setContent] = useState('');
    const [isToolModalOpen, setIsToolModalOpen] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser || !content.trim()) return;

        store.sendMessage(currentUser.id, conversationId, content);
        setContent('');
    };

    return (
        <>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <button 
                        type="button" 
                        onClick={() => setIsToolModalOpen(true)}
                        className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500"
                        title="Use Tools"
                    >
                        <ToolsIcon className="h-6 w-6" />
                    </button>
                    <textarea
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                        placeholder="Type a message..."
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500 resize-none"
                        rows={1}
                        style={{ maxHeight: '100px' }}
                    />
                    <button 
                        type="submit" 
                        disabled={!content.trim()} 
                        className="px-4 py-2 font-bold text-white bg-slate-800 rounded-full hover:bg-slate-700 disabled:bg-slate-400 dark:text-slate-800 dark:bg-slate-200 dark:hover:bg-slate-300 dark:disabled:bg-slate-600"
                    >
                        Send
                    </button>
                </form>
            </div>
            {isToolModalOpen && (
                <DMToolModal 
                    conversationId={conversationId} 
                    isOpen={isToolModalOpen} 
                    onClose={() => setIsToolModalOpen(false)} 
                />
            )}
        </>
    );
}