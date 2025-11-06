import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { UserIcon } from '../constants';

export default function Suggestions() {
    const { currentUser, store } = useAppContext();

    const suggestedCommunities = useMemo(() => {
        if (!currentUser) return [];
        const allCommunities = store.getAllCommunities();
        // Get communities user is already in
        const memberOfIds = new Set(allCommunities.filter(c => c.memberIds.includes(currentUser.id)).map(c => c.id));

        return allCommunities
            .filter(c => !memberOfIds.has(c.id)) // Not a member
            .sort((a, b) => b.memberIds.length - a.memberIds.length) // Sort by popularity
            .slice(0, 4); // Take top 4 for a 2x2 grid
    }, [currentUser, store.communities]);

    const suggestedUsers = useMemo(() => {
        if (!currentUser) return [];
        const allUsers = store.users;
        const followingIds = new Set(currentUser.following || []);

        return allUsers
            .filter(u => u.id !== currentUser.id && !followingIds.has(u.id)) // Not self, not following
            .sort((a, b) => {
                const followersA = store.getFollowers(a.id).length;
                const followersB = store.getFollowers(b.id).length;
                return followersB - followersA; // Sort by follower count
            })
            .slice(0, 4); // Take top 4 for a 2x2 grid
    }, [currentUser, store.users]);

    const handleJoin = (communityId: string) => {
        if (!currentUser) return;
        store.joinCommunity(communityId, currentUser.id);
    };
    
    const handleFollow = (userId: string) => {
        if (!currentUser) return;
        store.followUser(currentUser.id, userId);
    };

    if (!currentUser || (suggestedCommunities.length === 0 && suggestedUsers.length === 0)) {
        return null;
    }

    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md mb-4 p-4 space-y-6">
            {suggestedCommunities.length > 0 && (
                <div>
                    <h3 className="text-md font-bold mb-3 text-gray-700 dark:text-gray-300">Suggested Communities</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {suggestedCommunities.map(community => (
                            <div key={community.id} className="flex items-center justify-between gap-2 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-md border border-gray-200 dark:border-gray-700">
                                <div>
                                    <Link to={`/c/${community.name}`} className="font-semibold hover:underline text-sm text-slate-800 dark:text-slate-200">
                                        c/{community.name}
                                    </Link>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{community.memberIds.length} members</p>
                                </div>
                                <button 
                                    onClick={() => handleJoin(community.id)} 
                                    className="px-3 py-1 text-xs font-bold rounded-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 hover:bg-slate-700 dark:hover:bg-slate-300 flex-shrink-0 transition-colors"
                                >
                                    Join
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {suggestedUsers.length > 0 && (
                <div>
                    <h3 className="text-md font-bold mb-3 text-gray-700 dark:text-gray-300">People to Follow</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {suggestedUsers.map(user => (
                             <div key={user.id} className="flex items-center justify-between gap-2 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-md border border-gray-200 dark:border-gray-700">
                                <Link to={`/users/${user.username}`} className="flex items-center gap-3 hover:underline overflow-hidden flex-grow min-w-0">
                                    {user.profilePictureUrl ? (
                                        <img src={user.profilePictureUrl} alt={user.username} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                                    ) : (
                                        <UserIcon className="w-10 h-10 p-1 bg-gray-200 dark:bg-gray-700 rounded-full text-gray-500 flex-shrink-0" />
                                    )}
                                    <div className="truncate">
                                        <span className="font-semibold text-sm block truncate text-slate-800 dark:text-slate-200">u/{user.username}</span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400 block truncate">{store.getFollowers(user.id).length} followers</span>
                                    </div>
                                </Link>
                                <button 
                                    onClick={() => handleFollow(user.id)} 
                                    className="px-3 py-1 text-xs font-bold rounded-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 hover:bg-slate-700 dark:hover:bg-slate-300 flex-shrink-0 transition-colors"
                                >
                                    Follow
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}