import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { User } from '../types';

export default function SettingsPage() {
  const { currentUser, updateCurrentUserProfile } = useAppContext();
  const navigate = useNavigate();

  const [editedUsername, setEditedUsername] = useState('');
  const [editedBio, setEditedBio] = useState('');
  const [editedProfilePictureUrl, setEditedProfilePictureUrl] = useState('');
  const [editedPrivacy, setEditedPrivacy] = useState<User['privacy']>('public');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (currentUser) {
      setEditedUsername(currentUser.username);
      setEditedBio(currentUser.bio || '');
      setEditedProfilePictureUrl(currentUser.profilePictureUrl || '');
      setEditedPrivacy(currentUser.privacy || 'public');
    }
  }, [currentUser]);

  if (!currentUser) {
    navigate('/');
    return null;
  }

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedProfilePictureUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (editedUsername.trim() === '') {
        setError('Username cannot be empty.');
        return;
    }
    
    const updatedUser = updateCurrentUserProfile({
        username: editedUsername.trim(),
        bio: editedBio.trim(),
        profilePictureUrl: editedProfilePictureUrl.trim(),
        privacy: editedPrivacy,
    });

    if (updatedUser) {
        setSuccess('Profile updated successfully!');
        setTimeout(() => setSuccess(''), 3000);
        if (updatedUser.username !== currentUser.username) {
            navigate(`/users/${updatedUser.username}`);
        }
    } else {
        setError('That username is already taken.');
    }
  };


  return (
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold mb-6 border-b pb-4 dark:border-gray-700">User Settings</h1>
      
        <form onSubmit={handleSave} className="space-y-6">
            <h2 className="text-xl font-bold">Edit Profile</h2>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {success && <p className="text-green-500 text-sm">{success}</p>}
            
            <div>
                <label className="block text-sm font-medium mb-2">Profile Picture</label>
                <div className="flex items-start gap-4">
                    {editedProfilePictureUrl ? 
                        <img src={editedProfilePictureUrl} alt="Avatar preview" className="w-20 h-20 rounded-full object-cover flex-shrink-0" />
                        : <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0"/>
                    }
                    <div className="space-y-3 flex-grow">
                        <div>
                            <label htmlFor="pfp-file" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Upload from device</label>
                            <input 
                                id="pfp-file"
                                type="file"
                                accept="image/*"
                                onChange={handleProfilePictureChange}
                                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 dark:file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-200 dark:hover:file:bg-slate-600"
                            />
                        </div>
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                            </div>
                            <div className="relative flex justify-center">
                                <span className="bg-white dark:bg-gray-800 px-2 text-sm text-gray-500">
                                Or
                                </span>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="pfp-url" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">From a link</label>
                            <input 
                                id="pfp-url"
                                type="url"
                                placeholder="https://example.com/image.png"
                                value={!editedProfilePictureUrl.startsWith('data:image') ? editedProfilePictureUrl : ''}
                                onChange={e => setEditedProfilePictureUrl(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="username">Username</label>
              <input 
                id="username"
                type="text"
                value={editedUsername}
                onChange={(e) => setEditedUsername(e.target.value)}
                className="w-full max-w-sm px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                value={editedBio}
                onChange={(e) => setEditedBio(e.target.value)}
                className="w-full max-w-lg px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                rows={4}
                placeholder="A little about yourself..."
              />
            </div>
            <div>
                <label className="block text-sm font-medium mb-2">Privacy Settings</label>
                <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                        <input type="radio" name="privacy" value="public" checked={editedPrivacy === 'public'} onChange={() => setEditedPrivacy('public')} className="form-radio text-slate-600 dark:text-slate-400 bg-gray-200 dark:bg-gray-600 border-gray-300 dark:border-gray-500"/>
                        <span>Public</span>
                    </label>
                    <label className="flex items-center gap-2">
                        <input type="radio" name="privacy" value="private" checked={editedPrivacy === 'private'} onChange={() => setEditedPrivacy('private')} className="form-radio text-slate-600 dark:text-slate-400 bg-gray-200 dark:bg-gray-600 border-gray-300 dark:border-gray-500"/>
                        <span>Private</span>
                    </label>
                </div>
            </div>
            <div className="flex gap-2 justify-start pt-4 border-t border-gray-200 dark:border-gray-700">
              <button type="submit" className="px-6 py-2 font-bold text-white dark:text-slate-800 bg-slate-800 dark:bg-slate-200 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300">Save Changes</button>
            </div>
          </form>
    </div>
  );
}