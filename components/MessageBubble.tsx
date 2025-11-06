import React from 'react';
import { Message } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { timeAgo } from '../utils/helpers';

interface MessageBubbleProps {
  message: Message;
}

const GeminiIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.08,18H7.92A5.92,5.92,0,0,1,2,12,5.92,5.92,0,0,1,7.92,6H16.08A5.92,5.92,0,0,1,22,12,5.92,5.92,0,0,1,16.08,18ZM7.92,8A3.92,3.92,0,0,0,4,12a3.92,3.92,0,0,0,3.92,4H16.08A3.92,3.92,0,0,0,20,12a3.92,3.92,0,0,0-3.92-4Z" />
      <path d="M12,15a3,3,0,1,1,3-3A3,3,0,0,1,12,15Zm0-4a1,1,0,1,0,1,1A1,1,0,0,0,12,11Z" />
    </svg>
  );

// FIX: Changed MessageBubble to be a React.FC to fix type error with the 'key' prop.
const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const { currentUser } = useAppContext();
  const isSentByCurrentUser = message.senderId === currentUser?.id;

  if (message.isToolResult) {
    return (
        <div className="flex flex-col items-center my-4">
            <div className="text-center p-3 max-w-lg bg-gray-100 dark:bg-gray-700 border border-dashed border-gray-400 dark:border-gray-500 rounded-lg">
                <div className="flex items-center gap-2 mb-2 justify-center text-sm font-bold">
                    <GeminiIcon />
                    <span>Summary from Gemini</span>
                </div>
                <p className="text-sm">{message.content}</p>
            </div>
        </div>
    )
  }

  return (
    <div className={`flex gap-2 ${isSentByCurrentUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${isSentByCurrentUser ? 'bg-indigo-500 text-white rounded-br-lg' : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-lg'}`}>
        <p className="text-sm break-words">{message.content}</p>
      </div>
    </div>
  );
};

export default MessageBubble;
