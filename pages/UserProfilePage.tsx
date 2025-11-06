import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import PostCard from '../components/PostCard';
import { getVoteCount } from '../utils/helpers';
import { UserIcon } from '../constants';
import { Post } from '../types';

export default function UserProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { store, currentUser } = useAppContext();
  const navigate = useNavigate();

  const user = username ? store.getUserByUsername(username) : undefined;
  const posts = user ? store.getPostsByAuthorId(user.id) : [];

  const karma = user ? posts.reduce((total, post) => {
    return total + getVoteCount(store.getVotes(post.id));
  }, 0) : 0;
  
  const followerCount = user ? store.getFollowers(user.id).length : 0;
  const followingCount = user?.following?.length || 0;

  if (!user) {
    return <div className="text-center p-8">User not found.</div>;
  }

  const isOwnProfile = currentUser?.id === user.id;
  const isFollowing = currentUser?.following?.includes(user.id);

  const handleFollowToggle = () => {
      if (!currentUser) {
          alert("You must be logged in to follow users.");
          return;
      }
      if (isFollowing) {
          store.unfollowUser(currentUser.id, user.id);
      } else {
          store.followUser(currentUser.id, user.id);
      }
  };
  
  const handleMessage = () => {
      if (!currentUser) {
          alert("You must be logged in to message users.");
          return;
      }
      const conversation = store.startOrGetConversation(currentUser.id, user.id);
      navigate(`/dms/${conversation.id}`);
  };

  const canViewLists = user.privacy !== 'private' || isOwnProfile;

  if (user.privacy === 'private' && !isOwnProfile) {
    return (
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 text-center">
        <h2 className="text-2xl font-bold">🔒 This Profile is Private</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">The user has chosen to make their profile private.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-4 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row items-start gap-4">
          {user.profilePictureUrl ? (
            <img src={user.profilePictureUrl} alt={user.username} className="w-24 h-24 rounded-full object-cover border-2 border-gray-300 dark:border-gray-600" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
              <UserIcon className="w-16 h-16 text-gray-500" />
            </div>
          )}
          <div className="flex-grow">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold break-all">u/{user.username}</h1>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400 mt-2">
                    <span>Karma: <span className="font-bold">{karma}</span></span>
                    <span className="hidden sm:inline">•</span>
                      {canViewLists ? (
                      <Link to={`/users/${user.username}/followers`} className="hover:underline">
                          <span className="font-bold">{followerCount}</span> Followers
                      </Link>
                    ) : (
                      <span><span className="font-bold">{followerCount}</span> Followers</span>
                    )}
                    <span className="hidden sm:inline">•</span>
                      {canViewLists ? (
                      <Link to={`/users/${user.username}/following`} className="hover:underline">
                          Following: <span className="font-bold">{followingCount}</span>
                      </Link>
                      ) : (
                      <span>Following: <span className="font-bold">{followingCount}</span></span>
                      )}
                    <span className="hidden sm:inline">•</span>
                    {/* FIX: Corrected typo from `toLocaleDateDateString` to `toLocaleDateString`. */}
                    <span>Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex-shrink-0 flex items-center gap-2">
                {isOwnProfile ? (
                  <Link to="/settings" className="px-4 py-2 text-sm font-medium border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                      Edit Profile
                  </Link>
                ) : (
                  <>
                  <button onClick={handleMessage} className="px-4 py-2 text-sm font-bold rounded-full w-28 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600">
                      Message
                  </button>
                  <button onClick={handleFollowToggle} className={`px-4 py-2 text-sm font-bold rounded-full w-28 ${isFollowing ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600' : 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 hover:bg-slate-700 dark:hover:bg-slate-300'}`}>
                      {isFollowing ? 'Unfollow' : 'Follow'}
                  </button>
                  </>
                )}
              </div>
            </div>
            {user.bio ? 
                <p className="mt-4 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{user.bio}</p> :
                !isOwnProfile && <p className="mt-4 text-sm text-gray-500 italic">This user has not written a bio yet.</p>
            }
          </div>
        </div>
      </div>
      <h2 className="text-xl font-bold mb-4">Posts by u/{user.username}</h2>
      {posts.length > 0 ? (
        // FIX: Explicitly typing `post` to resolve type inference issue with the `key` prop.
        posts.sort((a,b) => b.createdAt - a.createdAt).map((post: Post) => <PostCard key={post.id} post={post} />)
      ) : (
        <p className="text-center p-8">This user hasn't posted anything yet.</p>
      )}
    </div>
  );
}
