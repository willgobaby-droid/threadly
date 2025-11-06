import React from 'react';
import { useParams } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import ConversationList from '../components/ConversationList';
import ConversationView from '../components/ConversationView';

export default function DMPage() {
    const { currentUser } = useAppContext();
    const { conversationId } = useParams<{ conversationId: string }>();

    if (!currentUser) {
        return <div className="text-center p-8">Please log in to view your messages.</div>;
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 flex h-[calc(100vh-120px)]">
            <div className={`w-full md:w-1/3 border-r border-gray-200 dark:border-gray-700 flex flex-col ${conversationId ? 'hidden md:flex' : 'flex'}`}>
                <ConversationList activeConversationId={conversationId} />
            </div>
            <div className={`w-full md:w-2/3 flex flex-col ${conversationId ? 'flex' : 'hidden md:flex'}`}>
                {conversationId ? (
                    <ConversationView conversationId={conversationId} />
                ) : (
                    <div className="flex-grow flex items-center justify-center text-gray-500 dark:text-gray-400">
                        <p>Select a conversation to start chatting.</p>
                    </div>
                )}
            </div>
        </div>
    );
}