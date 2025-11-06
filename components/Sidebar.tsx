import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';

function CreateCommunityModal({ onClose }: { onClose: () => void }) {
  // FIX: `createCommunity` is a method on the `store` object, not directly on the context.
  const { store, currentUser } = useAppContext();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!currentUser) {
      setError("You must be logged in.");
      return;
    }
    if (store.getCommunityByName(name)) {
      setError('A community with this name already exists.');
      return;
    }
    const newCommunity = store.createCommunity(name, description, currentUser.id);
    onClose();
    navigate(`/c/${newCommunity.name}`);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">&times;</button>
        <h2 className="text-2xl font-bold mb-6">Create a Community</h2>
        <form onSubmit={handleSubmit}>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1" htmlFor="comm-name">Name</label>
            <input type="text" id="comm-name" placeholder="c/yourcommunity" value={name} onChange={e => setName(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))} required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500" />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1" htmlFor="comm-desc">Description</label>
            <textarea id="comm-desc" value={description} onChange={e => setDescription(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500" rows={3}></textarea>
          </div>
          <button type="submit" className="w-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 font-bold py-2 px-4 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300 transition duration-300">Create Community</button>
        </form>
      </div>
    </div>
  );
}


export default function Sidebar() {
    const { currentUser, store } = useAppContext();
    const [isCreateCommunityOpen, setIsCreateCommunityOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const communities = store.getAllCommunities();

    const filteredCommunities = communities.filter(community =>
      community.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    return (
        <aside className="space-y-4">
            {currentUser && (
                 <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-bold mb-4">Welcome, {currentUser.username}!</h3>
                    <div className="flex flex-col gap-2">
                        <Link to="/submit" className="w-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 text-center font-bold py-2 px-4 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300 transition duration-300">
                            Create Post
                        </Link>
                        <button onClick={() => setIsCreateCommunityOpen(true)} className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold py-2 px-4 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition duration-300">
                            Create Community
                        </button>
                    </div>
                 </div>
            )}

            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                <h3 className="text-md font-bold mb-2 border-b border-gray-200 dark:border-gray-700 pb-2">Communities</h3>
                <div className="my-2">
                  <input
                    type="text"
                    placeholder="Search communities..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
                <ul>
                    {filteredCommunities.map((community, index) => (
                        <li key={community.id} className="py-2 flex items-center">
                            <span className="mr-3 font-bold text-gray-500">{index + 1}</span>
                            <Link to={`/c/${community.name}`} className="font-semibold hover:underline">c/{community.name}</Link>
                        </li>
                    ))}
                </ul>
            </div>
            {isCreateCommunityOpen && <CreateCommunityModal onClose={() => setIsCreateCommunityOpen(false)} />}
        </aside>
    );
}