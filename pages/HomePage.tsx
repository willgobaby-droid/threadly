import React, { useState, useMemo } from 'react';
import { useAppContext } from '../contexts/AppContext';
import PostCard from '../components/PostCard';
import { Post, SortOption } from '../types';
import { calculateHotness } from '../utils/helpers';
import Suggestions from '../components/Suggestions';

export default function HomePage() {
  const { store, currentUser } = useAppContext();
  const [sort, setSort] = useState<SortOption>('hot');
  const allPosts = store.getAllPosts();

  const sortedPosts = useMemo(() => {
    const postsCopy = [...allPosts];
    switch (sort) {
      case 'new':
        return postsCopy.sort((a, b) => b.createdAt - a.createdAt);
      case 'top':
        return postsCopy.sort((a, b) => {
            const scoreA = store.getVotes(a.id).reduce((sum, v) => sum + v.value, 0);
            const scoreB = store.getVotes(b.id).reduce((sum, v) => sum + v.value, 0);
            return scoreB - scoreA;
        });
      case 'following':
        if (!currentUser?.following) return [];
        return postsCopy
          .filter(post => currentUser.following?.includes(post.authorId))
          .sort((a, b) => b.createdAt - a.createdAt);
      case 'hot':
      default:
        return postsCopy.sort((a, b) => {
            const hotnessA = calculateHotness(a, store.getVotes(a.id));
            const hotnessB = calculateHotness(b, store.getVotes(b.id));
            return hotnessB - hotnessA;
        });
    }
  }, [allPosts, sort, store, currentUser]);

  const SUGGESTIONS_INDEX = 2; // Show after the 3rd post

  const SortButton = ({ type }: { type: SortOption }) => (
    <button
      onClick={() => setSort(type)}
      className={`px-4 py-2 text-sm font-semibold rounded-full ${sort === type ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
    >
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </button>
  );

  return (
    <div>
      <div className="bg-white dark:bg-gray-800 p-2 rounded-md shadow-sm mb-4 flex gap-2 border border-gray-200 dark:border-gray-700">
        <SortButton type="hot" />
        <SortButton type="new" />
        <SortButton type="top" />
        {currentUser && <SortButton type="following" />}
      </div>
      {sortedPosts.length > 0 ? (
        sortedPosts.map((post, index) => (
          <React.Fragment key={post.id}>
            <PostCard post={post} />
            {index === SUGGESTIONS_INDEX && currentUser && <Suggestions />}
          </React.Fragment>
        ))
      ) : (
        <p className="text-center p-8 text-gray-500">
          {sort === 'following' ? "You're not following anyone yet, or they haven't posted." : "No posts yet. Be the first!"}
        </p>
      )}
    </div>
  );
}