import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { User } from '../types';
import { UserIcon } from '../constants';

interface UserListPageProps {
  listType: 'followers' | 'following';
}

export default function UserListPage({ listType }: UserListPageProps) {
  const { username } = useParams<{ username: string }>();
  const { store } = useAppContext();
  const navigate = useNavigate();
  const user = username ? store.getUserByUsername(username) : null;

  if (!user) {
    return <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">User not found.</div>;
  }
  
  const userList = listType === 'followers' ? store.getFollowers(user.id) : store.getFollowing(user.id);
  const title = listType === 'followers' ? `Followers of u/${user.username}` : `u/${user.username} is Following`;

  return (
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
      <div className="flex items-center mb-6">
          <button onClick={() => navigate(-1)} className="mr-4 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
             &#x2190;
          </button>
          <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      
      {userList.length > 0 ? (
        <div className="space-y-4">
          {userList.map((listUser: User) => (
            <div key={listUser.id} className="flex items-center p-3 bg-gray-50 dark:bg-gray-900 rounded-md">
                <Link to={`/users/${listUser.username}`}>
                    {listUser.profilePictureUrl ? (
                      <img src={listUser.profilePictureUrl} alt={listUser.username} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                         <UserIcon className="w-8 h-8 text-gray-500" />
                      </div>
                    )}
                </Link>
                <div className="ml-4">
                    <Link to={`/users/${listUser.username}`} className="font-bold hover:underline">
                        {listUser.username}
                    </Link>
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{listUser.bio || "No bio available."}</p>
                </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center p-8 text-gray-500">
            {listType === 'followers' ? `u/${user.username} has no followers yet.` : `u/${user.username} is not following anyone yet.`}
        </p>
      )}
    </div>
  );
}