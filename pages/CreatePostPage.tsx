import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { PostType } from '../types';
import { TextIcon, ImageIcon, LinkIcon } from '../constants';

const DRAFT_KEY = 'threadly-post-draft';

export default function CreatePostPage() {
  const { store, currentUser } = useAppContext();
  const navigate = useNavigate();
  const [postType, setPostType] = useState<PostType>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUploadMethod, setImageUploadMethod] = useState<'upload' | 'link'>('upload');
  const communities = store.getAllCommunities();
  const [flair, setFlair] = useState('');
  const [error, setError] = useState('');

  // Post Settings State
  const [areCommentsDisabled, setAreCommentsDisabled] = useState(false);
  const [isNSFW, setIsNSFW] = useState(false);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const [communityId, setCommunityId] = useState<string | null>(communities[0]?.id || null);
  const [communitySearch, setCommunitySearch] = useState(communities[0] ? `c/${communities[0].name}`: '');
  const [isCommunityDropdownOpen, setIsCommunityDropdownOpen] = useState(false);
  const communityDropdownRef = useRef<HTMLDivElement>(null);

  // Load draft on mount
  useEffect(() => {
    if (!currentUser) return;
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        const parsedDraft = JSON.parse(savedDraft);
        setPostType(parsedDraft.postType || 'text');
        setTitle(parsedDraft.title || '');
        setContent(parsedDraft.content || '');
        setImageUrl(parsedDraft.imageUrl || '');
        setLinkUrl(parsedDraft.linkUrl || '');
        setCommunityId(parsedDraft.communityId || null);
        setCommunitySearch(parsedDraft.communitySearch || '');
        setFlair(parsedDraft.flair || '');
        setAreCommentsDisabled(parsedDraft.areCommentsDisabled || false);
        setIsNSFW(parsedDraft.isNSFW || false);
        setIsSpoiler(parsedDraft.isSpoiler || false);
      }
    } catch (e) {
      console.error("Failed to load post draft:", e);
      localStorage.removeItem(DRAFT_KEY);
    }
  }, [currentUser]);

  // Save draft on change
  useEffect(() => {
    if (!currentUser) return;
    // Check if there is any content worth saving
    const hasContent = title || content || imageUrl || linkUrl || flair || (communityId !== null) || (communitySearch && !communitySearch.includes(currentUser.username));
    
    if (hasContent) {
        const draftData = {
            postType, title, content, imageUrl, linkUrl, communityId,
            communitySearch, flair, areCommentsDisabled, isNSFW, isSpoiler
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));
    } else {
        localStorage.removeItem(DRAFT_KEY);
    }
  }, [postType, title, content, imageUrl, linkUrl, communityId, communitySearch, flair, areCommentsDisabled, isNSFW, isSpoiler, currentUser]);

  useEffect(() => {
    if (currentUser && !communityId && !communitySearch) {
        setCommunitySearch(`u/${currentUser.username} (Profile)`);
    }
  }, [currentUser, communityId, communitySearch]);

  const filteredCommunities = communitySearch.startsWith('c/')
    ? communities.filter(c => `c/${c.name.toLowerCase()}`.includes(communitySearch.toLowerCase()))
    : communities.filter(c => c.name.toLowerCase().includes(communitySearch.toLowerCase()));

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (communityDropdownRef.current && !communityDropdownRef.current.contains(event.target as Node)) {
        setIsCommunityDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [communityDropdownRef]);

  if (!currentUser) {
    return <div className="text-center p-8">You must be logged in to create a post.</div>;
  }
  
  const community = communityId ? store.communities.find(c => c.id === communityId) : null;
  const isBannedInSelectedCommunity = community && currentUser && community.bannedUserIds?.includes(currentUser.id);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('File is too large. Maximum size is 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
        setError('');
      };
      reader.onerror = () => {
        setError('Failed to read file.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isBannedInSelectedCommunity) {
        setError("You are banned from posting in this community.");
        return;
    }

    if (!title.trim() || !communitySearch.trim()) {
        setError("Title and a destination (community or profile) are required.");
        return;
    }
    
    if (postType === 'image' && !imageUrl) {
      setError("An image is required for an image post.");
      return;
    }

    const postData: any = {
      type: postType,
      title,
      authorId: currentUser.id,
      flair: flair.trim() || undefined,
      areCommentsDisabled,
      isNSFW,
      isSpoiler,
    };
    
    if (communityId) {
        postData.communityId = communityId;
    }
    if (postType === 'text') postData.content = content;
    if (postType === 'image') postData.imageUrl = imageUrl;
    if (postType === 'link') postData.linkUrl = linkUrl;

    const newPost = store.createPost(postData);

    localStorage.removeItem(DRAFT_KEY);

    if (newPost.communityId) {
        const community = store.communities.find(c => c.id === newPost.communityId);
        navigate(`/c/${community?.name}/posts/${newPost.id}`);
    } else {
        navigate(`/users/${currentUser.username}/posts/${newPost.id}`);
    }
  };

  const TabButton = ({ type, icon, label }: { type: PostType; icon: React.ReactNode; label: string }) => (
    <button
      type="button"
      onClick={() => setPostType(type)}
      className={`flex-1 flex items-center justify-center gap-2 p-4 font-semibold border-b-2 ${postType === type ? 'text-slate-800 dark:text-slate-200 border-slate-800 dark:border-slate-200' : 'text-gray-500 border-transparent hover:text-slate-600 dark:hover:text-slate-400'}`}
    >
      {icon} {label}
    </button>
  );

  return (
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
      <h1 className="text-2xl font-bold mb-4">Create a Post</h1>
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
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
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
                    {filteredCommunities.length > 0 ? (
                        filteredCommunities.map(c => (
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
                        ))
                    ) : (
                        <div className="px-4 py-2 text-gray-500">No communities found.</div>
                    )}
                </div>
            )}
        </div>
        
        <div className="border border-gray-300 dark:border-gray-600 rounded-t-md flex">
            <TabButton type="text" icon={<TextIcon className="w-5 h-5"/>} label="Text"/>
            <TabButton type="image" icon={<ImageIcon className="w-5 h-5"/>} label="Image"/>
            <TabButton type="link" icon={<LinkIcon className="w-5 h-5"/>} label="Link"/>
        </div>

        <div className="p-4 border border-t-0 border-gray-300 dark:border-gray-600 rounded-b-md">
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    required
                    className="w-full text-lg px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
            </div>
            {postType === 'text' && (
                <textarea
                    placeholder="Text (optional)"
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    rows={6}
                />
            )}
            {postType === 'image' && (
                <div>
                    <div className="flex border-b border-gray-300 dark:border-gray-600 mb-4">
                        <button type="button" onClick={() => setImageUploadMethod('upload')} className={`px-4 py-2 text-sm font-semibold ${imageUploadMethod === 'upload' ? 'border-b-2 border-slate-500 text-slate-800 dark:text-slate-200' : 'text-gray-500'}`}>Upload</button>
                        <button type="button" onClick={() => setImageUploadMethod('link')} className={`px-4 py-2 text-sm font-semibold ${imageUploadMethod === 'link' ? 'border-b-2 border-slate-500 text-slate-800 dark:text-slate-200' : 'text-gray-500'}`}>From Link</button>
                    </div>

                    {imageUploadMethod === 'upload' && (
                        <div>
                            <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Select Image File
                            </label>
                            <input
                                id="image-upload"
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 dark:file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-200 dark:hover:file:bg-slate-600"
                            />
                        </div>
                    )}

                    {imageUploadMethod === 'link' && (
                         <input
                            type="url"
                            placeholder="Paste image URL"
                            value={imageUrl.startsWith('data:image') ? '' : imageUrl}
                            onChange={e => setImageUrl(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                        />
                    )}

                    {imageUrl && (
                        <div className="mt-4">
                            <p className="text-sm font-medium mb-2">Image Preview:</p>
                            <img src={imageUrl} alt="Preview" className="max-w-full h-auto rounded-md border border-gray-300 dark:border-gray-600" />
                        </div>
                    )}
                </div>
            )}
            {postType === 'link' && (
                <input
                    type="url"
                    placeholder="Link URL"
                    value={linkUrl}
                    onChange={e => setLinkUrl(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
            )}
             <div className="mt-4">
                <input
                    type="text"
                    placeholder="Flair (e.g., Discussion, Showcase)"
                    value={flair}
                    onChange={e => setFlair(e.target.value)}
                    className="w-1/2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
            </div>
             <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-4">
                <button type="button" onClick={() => setShowSettings(!showSettings)} className="text-sm font-bold text-gray-600 dark:text-gray-300 hover:underline">
                    {showSettings ? 'Hide' : 'Show'} Post Settings
                </button>
                {showSettings && (
                    <div className="mt-4 space-y-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={areCommentsDisabled} onChange={e => setAreCommentsDisabled(e.target.checked)} className="form-checkbox h-5 w-5 rounded text-slate-600 bg-gray-200 dark:bg-gray-600 border-gray-300 dark:border-gray-500"/>
                            <span className="text-sm">Disable comments on this post</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={isNSFW} onChange={e => setIsNSFW(e.target.checked)} className="form-checkbox h-5 w-5 rounded text-slate-600 bg-gray-200 dark:bg-gray-600 border-gray-300 dark:border-gray-500"/>
                            <span className="text-sm">Mark as NSFW (Not Safe For Work)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={isSpoiler} onChange={e => setIsSpoiler(e.target.checked)} className="form-checkbox h-5 w-5 rounded text-slate-600 bg-gray-200 dark:bg-gray-600 border-gray-300 dark:border-gray-500"/>
                            <span className="text-sm">Mark as Spoiler</span>
                        </label>
                    </div>
                )}
            </div>
        </div>

        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
        {isBannedInSelectedCommunity && <p className="text-red-500 text-sm mt-4">You are banned from posting in this community.</p>}
        
        <div className="flex justify-end mt-4">
            <button type="submit" disabled={!!isBannedInSelectedCommunity} className="px-6 py-2 font-bold text-white dark:text-slate-800 bg-slate-800 dark:bg-slate-200 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300 disabled:opacity-50 disabled:cursor-not-allowed">Post</button>
        </div>
      </form>
    </div>
  );
}