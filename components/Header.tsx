import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { SunIcon, MoonIcon, UserIcon, BellIcon } from '../constants';
import AuthModal from './AuthModal';
import Logo from './Logo';
import { timeAgo } from '../utils/helpers';
import { Notification } from '../types';

const MailIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);

interface NotificationItemProps {
  notification: Notification;
  onClick: () => void;
  onMarkAsRead: (e: React.MouseEvent, notificationId: string) => void;
}

// FIX: Changed NotificationItem to be a React.FC to fix type error with the 'key' prop.
const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onClick, onMarkAsRead }) => {
    const { store } = useAppContext();
    const actor = store.getUserById(notification.actorId);

    const notificationText = {
        reply: 'replied to your post.',
        mention: `mentioned you in a ${notification.target.type}.`,
        dm: 'sent you a message.',
    };
    
    const getPostLink = () => {
        if (notification.type === 'dm') {
            return `/dms/${notification.target.id}`;
        }

        let postId: string | undefined;
        if (notification.target.type === 'post') {
            postId = notification.target.id;
        } else if (notification.target.type === 'comment') {
            const comment = store.getCommentById(notification.target.id);
            if (comment) postId = comment.postId;
        }
        
        if (!postId) return '/';

        const post = store.getPostById(postId);
        if (post) {
            const community = store.communities.find(c => c.id === post.communityId);
            const author = store.getUserById(post.authorId);
            if(community) {
                return `/c/${community.name}/posts/${post.id}`;
            } else if (author) {
                 return `/users/${author.username}/posts/${post.id}`;
            }
        }
        return '/'; // post or community not found
    };

    return (
      <div className={`flex items-center gap-2 pr-2 ${!notification.read ? 'bg-indigo-50 dark:bg-gray-900/50' : ''}`}>
        <Link 
          to={getPostLink()}
          onClick={onClick}
          className="flex items-center gap-3 flex-grow px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-l-md"
        >
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${!notification.read ? 'bg-indigo-500' : 'bg-transparent'}`}></div>
            <div className="flex-grow">
              <p><span className="font-bold">u/{actor?.username}</span> {notificationText[notification.type]}</p>
              <p className="text-xs text-gray-500">{timeAgo(notification.createdAt)}</p>
            </div>
        </Link>
         {!notification.read && (
              <button 
                  onClick={(e) => onMarkAsRead(e, notification.id)} 
                  className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 flex-shrink-0"
                  title="Mark as read"
                  aria-label="Mark notification as read"
              >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
              </button>
          )}
      </div>
    );
}


export default function Header() {
  const { theme, toggleTheme, currentUser, logout, store } = useAppContext();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const notifications = currentUser ? store.getNotificationsByUserId(currentUser.id) : [];
  const unreadNotifCount = notifications.filter(n => !n.read).length;

  const unreadDMCount = currentUser 
    ? store.getConversationsForUser(currentUser.id)
        .filter(c => c.lastMessageAt > (c.lastReadTimestamps[currentUser.id] || 0))
        .length
    : 0;
  
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuRef, notificationsRef]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(searchQuery.trim()){
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  }
  
  const handleNavigateAndMarkRead = (notificationId: string) => {
      if(currentUser) {
          store.markNotificationsAsRead(currentUser.id, [notificationId]);
      }
      setIsNotificationsOpen(false);
  }

  const handleMarkOneAsRead = (e: React.MouseEvent, notificationId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (currentUser) {
      store.markNotificationsAsRead(currentUser.id, [notificationId]);
    }
  };

  return (
    <>
      <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-50">
        <nav className="container mx-auto px-4 py-3 flex justify-between items-center gap-2">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-800 dark:text-slate-200 flex-shrink-0">
            <Logo className="h-8 w-8" />
            <span className="hidden sm:inline">Threadly</span>
          </Link>
          
          <div className="flex-1 max-w-xl mx-4">
            <form onSubmit={handleSearchSubmit}>
                <input
                    type="search"
                    placeholder="Search Threadly"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-full bg-gray-100 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
              {theme === 'light' ? <MoonIcon className="h-6 w-6" /> : <SunIcon className="h-6 w-6" />}
            </button>

            {currentUser ? (
              <>
              <Link to="/dms" className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 relative">
                  <MailIcon className="h-6 w-6" />
                  {unreadDMCount > 0 && <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800"></span>}
              </Link>
              <div className="relative" ref={notificationsRef}>
                  <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 relative">
                    <BellIcon className="h-6 w-6" />
                    {unreadNotifCount > 0 && <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800"></span>}
                  </button>
                  {isNotificationsOpen && (
                      <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-gray-700">
                          <div className="px-4 py-2 font-bold border-b dark:border-gray-700">Notifications</div>
                          {notifications.length > 0 ? (
                              // FIX: Explicitly typing `n` to resolve type inference issue with the `key` prop.
                              notifications.slice(0, 5).map((n: Notification) => <NotificationItem key={n.id} notification={n} onClick={() => handleNavigateAndMarkRead(n.id)} onMarkAsRead={handleMarkOneAsRead} />)
                          ) : (
                              <p className="p-4 text-sm text-gray-500">No notifications yet.</p>
                          )}
                          <Link to="/notifications" onClick={() => setIsNotificationsOpen(false)} className="block text-center px-4 py-2 text-sm font-bold text-indigo-500 hover:bg-gray-100 dark:hover:bg-gray-700">See all</Link>
                      </div>
                  )}
              </div>
              <div className="relative" ref={userMenuRef}>
                <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                  {currentUser.profilePictureUrl ? (
                    <img src={currentUser.profilePictureUrl} alt={currentUser.username} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <UserIcon className="h-8 w-8 p-1"/>
                  )}
                  <span className="hidden sm:inline">{currentUser.username}</span>
                </button>
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-gray-700">
                    <Link to={`/users/${currentUser.username}`} onClick={() => setIsUserMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">My Profile</Link>
                    <Link to="/saved" onClick={() => setIsUserMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Saved</Link>
                    <Link to="/settings" onClick={() => setIsUserMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Settings</Link>
                    <button onClick={() => { logout(); setIsUserMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Logout</button>
                  </div>
                )}
              </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={() => setIsAuthModalOpen(true)} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-400 dark:border-slate-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">Log In</button>
                <button onClick={() => setIsAuthModalOpen(true)} className="px-4 py-2 text-sm font-medium text-white dark:text-slate-800 bg-slate-800 dark:bg-slate-200 rounded-full hover:bg-slate-700 dark:hover:bg-slate-300">Sign Up</button>
              </div>
            )}
          </div>
        </nav>
      </header>
      {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} />}
    </>
  );
}
