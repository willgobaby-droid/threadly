import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { PostType } from '../types';
import { TextIcon, ImageIcon, LinkIcon } from '../constants';

export default function EditPostPage() {
  const { store, currentUser } = useAppContext();
  const navigate = useNavigate();
  const { postId } = useParams<{ postId: string }>();

  const [post, setPost] = useState(postId ? store.getPostById(postId) : null);
  const [postType, setPostType] = useState<PostType>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [flair, setFlair] = useState('');
  const [error, setError] = useState('');
  const [imageUploadMethod, setImageUploadMethod] = useState<'upload' | 'link'>('upload');

  // Post Settings State
  const [areCommentsDisabled, setAreCommentsDisabled] = useState(false);
  const [isNSFW, setIsNSFW] = useState(false);
  const [isSpoiler, setIsSpoiler] = useState(false);

  useEffect(() => {
    if (post) {
        if (currentUser?.id !== post.authorId) {
            navigate(`/`); // Redirect if not author
        }
        setPostType(post.type);
        setTitle(post.title);
        setContent(post.content || '');
        setImageUrl(post.imageUrl || '');
        if (post.imageUrl && !post.imageUrl.startsWith('data:image')) {
            setImageUploadMethod('link');
        }
        setLinkUrl(post.linkUrl || '');
        setFlair(post.flair || '');
        setAreCommentsDisabled(post.areCommentsDisabled || false);
        setIsNSFW(post.isNSFW || false);
        setIsSpoiler(post.isSpoiler || false);
    }
  }, [post, currentUser, navigate]);
  
  if (!currentUser) {
    return <div className="text-center p-8">You must be logged in to edit a post.</div>;
  }
  
  if (!post) {
    return <div className="text-center p-8">Post not found.</div>;
  }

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

  const community = post.communityId ? store.communities.find(c => c.id === post.communityId) : undefined;
  const author = store.getUserById(post.authorId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
        setError("Title is required.");
        return;
    }
    
    if (postType === 'image' && !imageUrl) {
      setError("An image is required for an image post.");
      return;
    }

    const postData: any = {
      type: postType,
      title,
      flair: flair.trim() || undefined,
      areCommentsDisabled,
      isNSFW,
      isSpoiler,
    };
    
    if (postType === 'text') postData.content = content;
    if (postType === 'image') postData.imageUrl = imageUrl;
    if (postType === 'link') postData.linkUrl = linkUrl;

    const updatedPost = store.updatePost(post.id, postData);
    if (updatedPost) {
        if(community) {
            navigate(`/c/${community.name}/posts/${updatedPost.id}`);
        } else if (author) {
            navigate(`/users/${author.username}/posts/${updatedPost.id}`);
        } else {
            navigate('/');
        }
    } else {
        setError("Failed to update the post.");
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
      <h1 className="text-2xl font-bold mb-4">Edit Post</h1>
      <form onSubmit={handleSubmit}>
        <div className="mb-4 p-2 bg-gray-100 dark:bg-gray-700 rounded-md">
            {community 
                ? <>Posting to <span className="font-bold">c/{community.name}</span></>
                : <>Posting to <span className="font-bold">Your Profile</span></>
            }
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
                <h3 className="text-sm font-bold text-gray-600 dark:text-gray-300 mb-2">Post Settings</h3>
                <div className="space-y-3">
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
            </div>
        </div>

        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
        
        <div className="flex justify-end mt-4 gap-2">
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-2 font-bold rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">Cancel</button>
            <button type="submit" className="px-6 py-2 font-bold text-white dark:text-slate-800 bg-slate-800 dark:bg-slate-200 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300">Save Changes</button>
        </div>
      </form>
    </div>
  );
}