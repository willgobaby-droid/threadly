import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import PostCard from '../components/PostCard';
import { timeAgo } from '../utils/helpers';
import { UserIcon } from '../constants';
import { Post } from '../types';

export default function CommunityPage() {
  const { communityName } = useParams<{ communityName: string }>();
  const { store, currentUser } = useAppContext();

  const community = communityName ? store.getCommunityByName(communityName) : undefined;
  const posts = community ? store.getPostsByCommunityId(community.id) : [];
  
  if (!community) {
    return <div className="text-center p-8">Community not found.</div>;
  }

  const isMember = currentUser && community.memberIds.includes(currentUser.id);
  const isModerator = currentUser && community.moderatorIds.includes(currentUser.id);
  const isBanned = currentUser && community.bannedUserIds?.includes(currentUser.id);

  const handleJoinLeave = () => {
    if (!currentUser) {
        alert("You must be logged in to join a community.");
        return;
    }
    if (isMember) {
        store.leaveCommunity(community.id, currentUser.id);
    } else {
        store.joinCommunity(community.id, currentUser.id);
    }
  };

  return (
    <div>
        {community.bannerImageUrl && (
            <div className="h-40 bg-cover bg-center rounded-t-lg" style={{ backgroundImage: `url(${community.bannerImageUrl})` }}></div>
        )}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-b-lg shadow-md mb-4 border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold">c/{community.name}</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">{community.description}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
                {currentUser && (
                    <button 
                        onClick={handleJoinLeave}
                        disabled={isBanned}
                        className={`px-4 py-2 text-sm font-bold rounded-full w-24 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${isBanned ? 'bg-red-500 text-white' : isMember ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600' : 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 hover:bg-slate-700 dark:hover:bg-slate-300'}`}
                    >
                        {isBanned ? 'Banned' : isMember ? 'Leave' : 'Join'}
                    </button>
                )}
                {isModerator && (
                    <Link to={`/c/${community.name}/settings`} className="px-4 py-2 text-xs font-medium border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        Settings
                    </Link>
                )}
            </div>
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-2/3 lg:w-3/4">
            {posts.length > 0 ? (
                // FIX: Explicitly typing `post` to resolve type inference issue with the `key` prop.
                posts.sort((a, b) => b.createdAt - a.createdAt).map((post: Post) => <PostCard key={post.id} post={post} />)
            ) : (
                <p className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">No posts in this community yet.</p>
            )}
        </div>
        <div className="w-full md:w-1/3 lg:w-1/4 space-y-4">
             <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                <h3 className="text-md font-bold mb-2 border-b border-gray-200 dark:border-gray-700 pb-2">About c/{community.name}</h3>
                <div className="text-xs text-gray-400 mt-2 flex flex-col gap-2">
                    <span>Created {timeAgo(community.createdAt)}</span>
                    <span>{community.memberIds.length} Members</span>
                </div>
            </div>

            {(community.rules && community.rules.length > 0) && (
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                    <h3 className="text-md font-bold mb-2">Rules</h3>
                    <ul className="list-decimal list-inside text-sm space-y-2">
                        {community.rules.map((rule, index) => <li key={index}>{rule}</li>)}
                    </ul>
                </div>
            )}

             <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                <h3 className="text-md font-bold mb-2">Moderators</h3>
                <ul>
                    {community.moderatorIds.map(modId => {
                        const mod = store.getUserById(modId);
                        if (!mod) return null;
                        return (
                            <li key={mod.id} className="py-1">
                                <Link to={`/users/${mod.username}`} className="flex items-center gap-2 hover:underline">
                                    {mod.profilePictureUrl ? (
                                        <img src={mod.profilePictureUrl} alt={mod.username} className="w-6 h-6 rounded-full object-cover" />
                                    ) : (
                                        <UserIcon className="w-6 h-6 p-0.5" />
                                    )}
                                    <span>u/{mod.username}</span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
}
