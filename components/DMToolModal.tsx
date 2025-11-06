import React, { useState } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { summarizeConversation } from '../services/geminiService';

interface DMToolModalProps {
  conversationId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function DMToolModal({ conversationId, isOpen, onClose }: DMToolModalProps) {
  const { store } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSummarize = async () => {
    setIsLoading(true);
    setError('');
    
    const messages = store.getMessagesByConversationId(conversationId);
    const conversation = store.getConversationById(conversationId);
    
    if (!conversation) {
        setError("Could not find conversation.");
        setIsLoading(false);
        return;
    }

    // Create a map of user IDs to usernames for the service
    const userMap: { [id: string]: string | undefined } = {};
    conversation.participantIds.forEach(id => {
        userMap[id] = store.getUserById(id)?.username;
    });

    try {
        const summary = await summarizeConversation(messages, userMap);
        store.addToolResultMessage(conversationId, summary);
        onClose();
    } catch (err) {
        setError('Failed to generate summary.');
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-sm relative">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">&times;</button>
        <h2 className="text-xl font-bold mb-4">Chat Tools</h2>
        
        <div className="space-y-3">
            <button 
                onClick={handleSummarize}
                disabled={isLoading}
                className="w-full text-left p-3 rounded-md bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 flex items-center gap-3"
            >
                <span className="text-xl">✨</span>
                <div>
                    <span className="font-semibold">Summarize with Gemini</span>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Get a quick summary of the conversation so far.</p>
                </div>
            </button>
        </div>
        
        {isLoading && <p className="text-sm text-center mt-4">Generating summary...</p>}
        {error && <p className="text-sm text-center text-red-500 mt-4">{error}</p>}
        
      </div>
    </div>
  );
}