import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';

export default function CommunitySettingsPage() {
  const { communityName } = useParams<{ communityName: string }>();
  const { store, currentUser } = useAppContext();
  const navigate = useNavigate();

  const community = communityName ? store.getCommunityByName(communityName) : null;

  const [description, setDescription] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [rules, setRules] = useState<string[]>([]);
  
  useEffect(() => {
    if (community) {
      setDescription(community.description || '');
      setBannerUrl(community.bannerImageUrl || '');
      setRules(community.rules || []);
    }
  }, [community]);

  if (!community) {
    return <div className="text-center p-8">Community not found.</div>;
  }

  const posts = store.getPostsByCommunityId(community.id).sort((a,b) => b.createdAt - a.createdAt);
  const members = community.memberIds.map(id => store.getUserById(id)).filter((u): u is NonNullable<typeof u> => u !== null && u !== undefined);
  const bannedUsers = (community.bannedUserIds || []).map(id => store.getUserById(id)).filter((u): u is NonNullable<typeof u> => u !== null && u !== undefined);
  
  const isModerator = currentUser && community.moderatorIds.includes(currentUser.id);

  if (!isModerator) {
    return <div className="text-center p-8">You do not have permission to view this page.</div>;
  }

  const handleRuleChange = (index: number, value: string) => {
    const newRules = [...rules];
    newRules[index] = value;
    setRules(newRules);
  };

  const addRule = () => {
    setRules([...rules, '']);
  };

  const removeRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    store.updateCommunity(community.id, {
        description,
        bannerImageUrl: bannerUrl,
        rules: rules.filter(rule => rule.trim() !== ''),
    });
    navigate(`/c/${community.name}`);
  };

  const handleRemovePost = (postId: string) => {
      if (window.confirm("Are you sure you want to remove this post? This cannot be undone.")) {
          store.deletePost(postId);
      }
  };

  const handleBanUser = (userId: string) => {
    const userToBan = store.getUserById(userId);
    if (userToBan && window.confirm(`Are you sure you want to ban u/${userToBan.username}? They will be removed and unable to post, comment, or rejoin.`)) {
        store.banUserFromCommunity(community.id, userId);
    }
  };

  const handleUnbanUser = (userId: string) => {
      store.unbanUserFromCommunity(community.id, userId);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold mb-6">Settings for c/{community.name}</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="comm-desc">Description</label>
              <textarea
                id="comm-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="comm-banner">Banner Image URL</label>
              <input 
                id="comm-banner"
                type="url"
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                placeholder="https://example.com/banner.jpg"
              />
            </div>
             <div>
                <label className="block text-sm font-medium mb-2">Community Rules</label>
                <div className="space-y-2">
                    {rules.map((rule, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <input 
                                type="text"
                                value={rule}
                                onChange={(e) => handleRuleChange(index, e.target.value)}
                                className="flex-grow px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                                placeholder={`Rule ${index + 1}`}
                            />
                            <button type="button" onClick={() => removeRule(index)} className="px-3 py-2 text-sm font-bold text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded-full">
                                &#x2715;
                            </button>
                        </div>
                    ))}
                </div>
                <button type="button" onClick={addRule} className="mt-2 px-4 py-2 text-xs font-bold rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600">
                    Add Rule
                </button>
             </div>
             <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button type="button" onClick={() => navigate(-1)} className="px-6 py-2 font-bold rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">Cancel</button>
                <button type="submit" className="px-6 py-2 font-bold text-white dark:text-slate-800 bg-slate-800 dark:bg-slate-200 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300">Save Changes</button>
            </div>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold mb-4">Moderation</h2>

            <div className="mb-8">
                <h3 className="text-lg font-semibold mb-2">Manage Posts</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-2 border border-gray-200 dark:border-gray-700 rounded-md p-2">
                {posts.length > 0 ? posts.map(post => {
                    const author = store.getUserById(post.authorId);
                    const postLink = `/c/${community.name}/posts/${post.id}`;
                    return (
                        <div key={post.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                            <div className="truncate pr-4">
                                <Link to={postLink} className="font-semibold hover:underline truncate">{post.title}</Link>
                                <p className="text-xs text-gray-500">by u/{author?.username || 'unknown'}</p>
                            </div>
                            <button onClick={() => handleRemovePost(post.id)} className="text-red-500 font-bold text-sm flex-shrink-0 hover:underline">Remove</button>
                        </div>
                    )
                }) : <p className="text-sm text-gray-500 p-2">No posts in this community.</p>}
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold mb-2">Manage Users</h3>
                <div className="mb-6">
                    <h4 className="text-md font-semibold mb-2 text-gray-600 dark:text-gray-300">Members ({members.length})</h4>
                     <div className="space-y-2 max-h-96 overflow-y-auto pr-2 border border-gray-200 dark:border-gray-700 rounded-md p-2">
                        {members.map(member => (
                            !community.moderatorIds.includes(member.id) && (
                                <div key={member.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                                    <Link to={`/users/${member.username}`} className="font-semibold hover:underline">u/{member.username}</Link>
                                    <button onClick={() => handleBanUser(member.id)} className="text-red-500 font-bold text-sm flex-shrink-0 hover:underline">Ban</button>
                                </div>
                            )
                        ))}
                    </div>
                </div>
                 <div>
                    <h4 className="text-md font-semibold mb-2 text-gray-600 dark:text-gray-300">Banned Users ({bannedUsers.length})</h4>
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-2 border border-gray-200 dark:border-gray-700 rounded-md p-2">
                        {bannedUsers.length > 0 ? bannedUsers.map(bannedUser => (
                            <div key={bannedUser.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                                <p className="font-semibold text-gray-500">u/{bannedUser.username}</p>
                                <button onClick={() => handleUnbanUser(bannedUser.id)} className="text-green-500 font-bold text-sm flex-shrink-0 hover:underline">Unban</button>
                            </div>
                        )) : <p className="text-sm text-gray-500 p-2">No users are banned.</p>}
                    </div>
                </div>
            </div>
        </div>

    </div>
  )
}