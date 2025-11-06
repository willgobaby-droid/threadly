import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { UserIcon } from '../constants';
import MessageBubble from './MessageBubble';
import DMInput from './DMInput';
import { Message } from '../types';

interface ConversationViewProps {
    conversationId: string;
}

export default function ConversationView({ conversationId }: ConversationViewProps) {
    const { currentUser, store } = useAppContext();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const conversation = store.getConversationById(conversationId);
    const messages = store.getMessagesByConversationId(conversationId);

    useEffect(() => {
        if (currentUser) {
            store.markConversationAsRead(currentUser.id, conversationId);
        }
    }, [currentUser, conversationId, messages.length, store.markConversationAsRead]);
    
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (!currentUser || !conversation) return null;

    const otherParticipantId = conversation.participantIds.find(id => id !== currentUser.id);
    const otherUser = otherParticipantId ? store.getUserById(otherParticipantId) : null;

    return (
        <>
            <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
                <Link to={`/users/${otherUser?.username}`}>
                    {otherUser?.profilePictureUrl ? (
                        <img src={otherUser.profilePictureUrl} alt={otherUser.username} className="w-10 h-10 rounded-full object-cover"/>
                    ) : (
                        <UserIcon className="w-10 h-10 p-1.5 rounded-full bg-gray-200 dark:bg-gray-600"/>
                    )}
                </Link>
                <h2 className="font-bold text-lg">{otherUser?.username || 'Unknown User'}</h2>
            </div>
            <div className="flex-grow overflow-y-auto p-4 space-y-4">
                {/* FIX: Explicitly typing `message` to resolve type inference issue with the `key` prop. */}
                {messages.map((message: Message) => (
                    <MessageBubble key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} />
            </div>
            <DMInput conversationId={conversation.id} />
        </>
    );
}
