import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { Notification } from '../types';
import { timeAgo } from '../utils/helpers';
import { UserIcon } from '../constants';

export default function NotificationsPage() {
  const { store, currentUser } = useAppContext();
  const navigate = useNavigate();

  if (!currentUser) {
    navigate('/');
    return null;
  }
  
  const notifications = store.getNotificationsByUserId(currentUser.id);
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    store.markNotificationsAsRead(currentUser.id);
  };
  
  const handleNotificationClick = (notification: Notification) => {
      store.markNotificationsAsRead(currentUser.id, [notification.id]);
      const post = store.getPostById(notification.target.id) || store.posts.find(p => p.id === (store.getCommentById(notification.target.id)?.postId));
      if (post) {
          const community = store.communities.find(c => c.id === post.communityId);
          navigate(`/c/${community?.name}/posts/${post.id}`);
      }
  };

  const getNotificationMessage = (notification: Notification): React.ReactElement => {
    const actor = store.getUserById(notification.actorId);
    
    let actionText = '';
    if (notification.type === 'reply') {
        actionText = 'replied to your post:';
    } else if (notification.type === 'mention') {
        actionText = `mentioned you in a ${notification.target.type}:`;
    }

    return (
        <div className="flex-grow">
            <p>
                <Link to={`/users/${actor?.username}`} className="font-bold hover:underline">u/{actor?.username}</Link>
                <span className="ml-1">{actionText}</span>
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300 italic p-2 bg-gray-100 dark:bg-gray-700 rounded-md my-1">
                "{notification.target.title}"
            </p>
            <span className="text-xs text-gray-500 dark:text-gray-400">{timeAgo(notification.createdAt)}</span>
        </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6 pb-4 border-b dark:border-gray-700">
            <h1 className="text-2xl font-bold">Notifications</h1>
            {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="text-sm font-semibold text-indigo-500 hover:underline">
                    Mark all as read
                </button>
            )}
        </div>

        {notifications.length > 0 ? (
            <div className="space-y-2">
                {notifications.map(n => (
                    <div 
                        key={n.id} 
                        onClick={() => handleNotificationClick(n)}
                        className={`flex items-start gap-3 p-3 rounded-md cursor-pointer ${n.read ? 'opacity-70' : 'bg-indigo-50 dark:bg-gray-900'}`}
                    >
                        <div className={`w-2 h-2 rounded-full bg-indigo-500 mt-1.5 ${n.read ? 'opacity-0' : ''}`}></div>
                        {getNotificationMessage(n)}
                    </div>
                ))}
            </div>
        ) : (
            <p className="text-center p-8 text-gray-500">You have no notifications.</p>
        )}
    </div>
  );
}