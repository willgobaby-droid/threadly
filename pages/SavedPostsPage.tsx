import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import PostCard from '../components/PostCard';
import { Post } from '../types';

export default function SavedPostsPage() {
    const { store, currentUser } = useAppContext();
    const navigate = useNavigate();

    if (!currentUser) {
        navigate('/');
        return null;
    }

    const savedPosts = (currentUser.savedPostIds || [])
        .map(postId => store.getPostById(postId))
        .filter((post): post is NonNullable<typeof post> => post !== null && post !== undefined)
        .sort((a, b) => b.createdAt - a.createdAt);

    return (
        <div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-4 border border-gray-200 dark:border-gray-700">
                <h1 className="text-2xl font-bold">Your Saved Posts</h1>
            </div>

            {savedPosts.length > 0 ? (
                // FIX: Explicitly typing `post` to resolve type inference issue with the `key` prop.
                savedPosts.map((post: Post) => <PostCard key={post.id} post={post} />)
            ) : (
                <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <p className="text-gray-500">You haven't saved any posts yet.</p>
                    <p className="text-sm text-gray-400 mt-2">Click the 'Save' button on a post to add it to this list.</p>
                </div>
            )}
        </div>
    );
}
