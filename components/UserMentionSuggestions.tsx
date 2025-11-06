import React from 'react';
import { User } from '../types';

interface UserMentionSuggestionsProps {
    query: string;
    onSelect: (username: string) => void;
    users: User[];
}

const UserMentionSuggestions: React.FC<UserMentionSuggestionsProps> = ({ query, onSelect, users }) => {
    if (!query) return null;

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().startsWith(query.toLowerCase())
    ).slice(0, 5); // Limit to 5 suggestions

    if (filteredUsers.length === 0) return null;

    return (
        <div className="absolute z-20 w-full bottom-full mb-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto">
            {filteredUsers.map(user => (
                <div
                    key={user.id}
                    // Use onMouseDown to prevent the textarea blur event from hiding the suggestions before the click is registered
                    onMouseDown={(e) => { e.preventDefault(); onSelect(user.username); }}
                    className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm"
                >
                    {user.username}
                </div>
            ))}
        </div>
    );
};

export default UserMentionSuggestions;
