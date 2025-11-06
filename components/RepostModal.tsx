import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Post } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { timeAgo } from '../utils/helpers';

interface RepostModalProps {
  post: Post;
  isOpen: boolean;
  onClose: () => void;
}

export default function RepostModal({ post, isOpen, onClose }: RepostModalProps) {
  const { store, currentUser } = useAppContext();
  const navigate = useNavigate();

  const [title, setTitle] = useState(post.title);
  const communities = store.getAllCommunities();
  const [communityId, setCommunityId] = useState<string | null>(null);
  const [communitySearch, setCommunitySearch] = useState('');
  const [isCommunityDropdownOpen, setIsCommunityDropdownOpen] = useState(false);
  const communityDropdownRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');

  const originalAuthor = store.getUserById(post.authorId);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (communityDropdownRef.current && !communityDropdownRef.current.contains(event.target as Node)) {
        setIsCommunityDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [communityDropdownRef]);

  if (!isOpen || !currentUser) return null;

  const filteredCommunities = communitySearch.startsWith('c/')
    ? communities.filter(c => `c/${c.name.toLowerCase()}`.includes(communitySearch.toLowerCase()))
    : communities.filter(c => c.name.toLowerCase().includes(communitySearch.toLowerCase()));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !communitySearch.trim()) {
      setError("Title and a destination are required.");
      return;
    }

    const repostData: Omit<Post, 'id' | 'createdAt' | 'mentions'> = {
      ...post,
      title,
      authorId: currentUser.id,
      repostOf: post.id,
      communityId: communityId || undefined,
    };
    
    // clean up fields that shouldn't be copied
    delete (repostData as any).id;
    delete (repostData as any).createdAt;
    delete (repostData as any).mentions;


    const newPost = store.createPost(repostData);

    if (newPost.communityId) {
        const community = store.communities.find(c => c.id === newPost.communityId);
        navigate(`/c/${community?.name}/posts/${newPost.id}`);
    } else {
        navigate(`/users/${currentUser.username}/posts/${newPost.id}`);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg relative">
        <h2 className="text-xl font-bold mb-4">Crosspost</h2>
        <form onSubmit={handleSubmit}>
            <div className="mb-4 relative" ref={communityDropdownRef}>
                <label className="block text-sm font-medium mb-1">Choose a destination</label>
                <input
                    type="text"
                    placeholder="Search for a community or choose your profile"
                    value={communitySearch}
                    onFocus={() => setIsCommunityDropdownOpen(true)}
                    onChange={e => {
                        setCommunitySearch(e.target.value);
                        setCommunityId(null);
                        if (!isCommunityDropdownOpen) setIsCommunityDropdownOpen(true);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
                {isCommunityDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-40 overflow-y-auto">
                        <div
                            onClick={() => {
                                setCommunityId(null);
                                setCommunitySearch(`u/${currentUser.username} (Profile)`);
                                setIsCommunityDropdownOpen(false);
                            }}
                            className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer font-semibold border-b dark:border-gray-700"
                        >
                            u/{currentUser.username} (Your Profile)
                        </div>
                        {filteredCommunities.map(c => (
                            <div
                                key={c.id}
                                onClick={() => {
                                    setCommunityId(c.id);
                                    setCommunitySearch(`c/${c.name}`);
                                    setIsCommunityDropdownOpen(false);
                                }}
                                className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                            >
                                c/{c.name}
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
            </div>
             <div className="mb-4 border border-gray-300 dark:border-gray-600 rounded-md p-3">
                <p className="text-xs text-gray-500 dark:text-gray-400">Original post by u/{originalAuthor?.username} • {timeAgo(post.createdAt)}</p>
                <h3 className="font-bold my-1">{post.title}</h3>
                <div className="max-h-24 overflow-hidden text-sm mt-1">
                    {post.type === 'text' && <p>{post.content}</p>}
                    {post.type === 'image' && <img src={post.imageUrl} alt={post.title} className="max-w-full h-auto rounded-sm" />}
                    {post.type === 'link' && <a href={post.linkUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline">{post.linkUrl}</a>}
                </div>
             </div>

            {error && <p className="text-red-500 text-sm my-2">{error}</p>}

            <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-4 py-2 font-bold rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 font-bold text-white dark:text-slate-800 bg-slate-800 dark:bg-slate-200 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300">Post</button>
            </div>
        </form>
      </div>
    </div>
  );
}