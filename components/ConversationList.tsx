import React from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { timeAgo } from '../utils/helpers';
import { UserIcon } from '../constants';

interface ConversationListProps {
    activeConversationId?: string;
}

export default function ConversationList({ activeConversationId }: ConversationListProps) {
    const { currentUser, store } = useAppContext();

    if (!currentUser) return null;

    const conversations = store.getConversationsForUser(currentUser.id);

    return (
        <>
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h1 className="text-xl font-bold">Messages</h1>
            </div>
            <div className="flex-grow overflow-y-auto">
                {conversations.length === 0 ? (
                    <p className="p-4 text-sm text-gray-500">You have no conversations yet.</p>
                ) : (
                    conversations.map(conv => {
                        const otherParticipantId = conv.participantIds.find(id => id !== currentUser.id);
                        const otherUser = otherParticipantId ? store.getUserById(otherParticipantId) : null;
                        const lastMessage = store.getLatestMessageForConversation(conv.id);
                        const isUnread = conv.lastMessageAt > (conv.lastReadTimestamps[currentUser.id] || 0);

                        return (
                            <Link 
                                to={`/dms/${conv.id}`} 
                                key={conv.id} 
                                className={`flex items-center gap-3 p-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 ${activeConversationId === conv.id ? 'bg-gray-100 dark:bg-gray-900' : ''}`}
                            >
                                {otherUser?.profilePictureUrl ? (
                                    <img src={otherUser.profilePictureUrl} alt={otherUser.username} className="w-12 h-12 rounded-full object-cover"/>
                                ) : (
                                    <UserIcon className="w-12 h-12 p-2 rounded-full bg-gray-200 dark:bg-gray-600"/>
                                )}
                                <div className="flex-grow overflow-hidden">
                                    <div className="flex justify-between items-center">
                                        <p className={`font-bold truncate ${isUnread ? 'text-slate-800 dark:text-slate-100' : 'text-gray-600 dark:text-gray-300'}`}>
                                            {otherUser?.username || 'Unknown User'}
                                        </p>
                                        <p className="text-xs text-gray-400 flex-shrink-0">{timeAgo(conv.lastMessageAt)}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {isUnread && <div className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0"></div>}
                                        <p className={`text-sm truncate ${isUnread ? 'text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-400'}`}>
                                            {lastMessage?.senderId === currentUser.id && 'You: '}
                                            {lastMessage?.isToolResult ? <em>Tool Result</em> : lastMessage?.content}
                                        </p>
                                    </div>
                                </div>
                            </Link>
                        )
                    })
                )}
            </div>
        </>
    );
}