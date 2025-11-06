import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import PostCard from '../components/PostCard';
import { UserIcon } from '../constants';
import { Post } from '../types';

export default function SearchPage() {
    const [searchParams] = useSearchParams();
    const { store } = useAppContext();
    const query = searchParams.get('q') || '';
    const [activeTab, setActiveTab] = useState<'posts' | 'communities' | 'users'>('posts');

    const results = useMemo(() => {
        if (!query) return { posts: [], communities: [], users: [] };
        const lowerCaseQuery = query.toLowerCase();

        const getScore = (text: string | undefined | null, weight: number) => {
            if (!text) return 0;
            return text.toLowerCase().includes(lowerCaseQuery) ? weight : 0;
        }

        const scoredPosts = store.posts.map(p => {
            const score = getScore(p.title, 5) + getScore(p.content, 2);
            return { item: p, score };
        }).filter(p => p.score > 0).sort((a, b) => b.score - a.score);

        const scoredCommunities = store.communities.map(c => {
            const score = getScore(c.name, 5) + getScore(c.description, 2);
            return { item: c, score };
        }).filter(c => c.score > 0).sort((a, b) => b.score - a.score);
        
        const scoredUsers = store.users.map(u => {
            const score = getScore(u.username, 5) + getScore(u.bio, 1);
            return { item: u, score };
        }).filter(u => u.score > 0).sort((a, b) => b.score - a.score);

        return { 
            posts: scoredPosts.map(p => p.item), 
            communities: scoredCommunities.map(c => c.item), 
            users: scoredUsers.map(u => u.item)
        };
    }, [query, store.posts, store.communities, store.users]);

    const hasResults = results.posts.length > 0 || results.communities.length > 0 || results.users.length > 0;

    useEffect(() => {
        if (results.posts.length > 0) {
            setActiveTab('posts');
        } else if (results.communities.length > 0) {
            setActiveTab('communities');
        } else if (results.users.length > 0) {
            setActiveTab('users');
        }
    }, [query, results]);

    const TabButton = ({ type, label, count }: { type: 'posts' | 'communities' | 'users', label: string, count: number}) => (
        <button
            onClick={() => setActiveTab(type)}
            disabled={count === 0}
            className={`px-4 py-2 text-sm font-semibold rounded-t-md border-b-2 ${activeTab === type ? 'text-slate-800 dark:text-slate-200 border-slate-800 dark:border-slate-200' : 'text-gray-500 border-transparent hover:border-gray-300 dark:hover:border-gray-600'} disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
        >
            {label} ({count})
        </button>
    );

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">
                Search results for: <span className="text-indigo-500 break-all">"{query}"</span>
            </h1>

            {!hasResults ? (
                <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                    <p className="text-gray-500">No results found. Try a different search term.</p>
                </div>
            ) : (
                <>
                    <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4">
                        <TabButton type="posts" label="Posts" count={results.posts.length} />
                        <TabButton type="communities" label="Communities" count={results.communities.length} />
                        <TabButton type="users" label="Users" count={results.users.length} />
                    </div>
                    
                    <div className="space-y-4">
                        {/* FIX: Explicitly typing `post` to resolve type inference issue with the `key` prop. */}
                        {activeTab === 'posts' && results.posts.map((post: Post) => <PostCard key={post.id} post={post} />)}

                        {activeTab === 'communities' && results.communities.map(community => (
                            <Link key={community.id} to={`/c/${community.name}`} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200 dark:border-gray-700">
                                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-md flex items-center justify-center font-bold text-lg flex-shrink-0">
                                    c/
                                </div>
                                <div className="overflow-hidden">
                                    <h3 className="font-bold truncate">c/{community.name}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{community.description}</p>
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{community.memberIds.length} members</p>
                                </div>
                            </Link>
                        ))}

                        {activeTab === 'users' && results.users.map(user => (
                            <Link key={user.id} to={`/users/${user.username}`} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200 dark:border-gray-700">
                                {user.profilePictureUrl ? (
                                    <img src={user.profilePictureUrl} alt={user.username} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                                ) : (
                                    <UserIcon className="w-12 h-12 p-2 bg-gray-200 dark:bg-gray-700 rounded-full text-gray-500 flex-shrink-0" />
                                )}
                                <div className="overflow-hidden">
                                    <h3 className="font-bold truncate">u/{user.username}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{user.bio || "No bio yet."}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
