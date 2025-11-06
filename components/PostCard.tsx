
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Post } from '../types';
import { useAppContext } from '../contexts/AppContext';
import VoteButtons from './VoteButtons';
import { timeAgo } from '../utils/helpers';
import { CommentIcon, UserIcon, RepostIcon, SaveIcon, SaveIconFilled, ReactIcon, MarkTogetherIcon, MarkTogetherIconFilled } from '../constants';
import RepostModal from './RepostModal';
import EmojiPicker from './EmojiPicker';
import ReactionsDisplay from './ReactionsDisplay';

const ModeratorShield = (props: React.SVGProps<SVGSVGElement> & { title?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
    </svg>
);

// FIX: Switched to a dedicated interface for props to avoid potential parsing issues with inline types.
interface ContentSpoilerProps {
    type: 'NSFW' | 'Spoiler';
    children: React.ReactNode;
}

// FIX: Changed ContentSpoiler to be a React.FC to fix type error with the 'children' prop.
const ContentSpoiler: React.FC<ContentSpoilerProps> = ({ type, children }) => {
    const [isRevealed, setIsRevealed] = useState(false);

    if (isRevealed) {
        return <>{children}</>;
    }

    return (
        <div className="relative h-48 flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-md overflow-hidden">
            <div className="absolute inset-0 backdrop-blur-md"></div>
            <div className="relative z-10 text-center">
                <p className="font-bold text-lg">{type}</p>
                <button onClick={() => setIsRevealed(true)} className="mt-2 px-4 py-2 text-sm font-semibold bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-800 rounded-full">
                    Click to reveal
                </button>
            </div>
        </div>
    );
};

const RepostedFrom = ({ originalPostId }: { originalPostId: string }) => {
    const { store } = useAppContext();
    const originalPost = store.getPostById(originalPostId);
    if (!originalPost) return null;

    const author = store.getUserById(originalPost.authorId);
    const community = originalPost.communityId ? store.communities.find(c => c.id === originalPost.communityId) : null;
    
    const linkToPost = community
        ? `/c/${community.name}/posts/${originalPost.id}`
        : `/users/${author?.username}/posts/${originalPost.id}`;

    return (
        <Link to={linkToPost} className="block border border-gray-300 dark:border-gray-600 rounded-md p-2 mt-2 hover:border-gray-400 dark:hover:border-gray-500">
            <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center flex-wrap">
                {community && <span className="font-bold">c/{community.name}</span>}
                {community && <span className="mx-1">•</span>}
                <span>Posted by u/{author?.username || 'unknown'}</span>
                <span className="mx-1">•</span>
                <span>{timeAgo(originalPost.createdAt)}</span>
            </div>
            <h4 className="font-bold text-sm my-1">{originalPost.title}</h4>
        </Link>
    );
}

interface PostCardProps {
  post: Post;
}

// FIX: Changed PostCard to be a React.FC to fix type error with the 'key' prop.
const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { store, currentUser } = useAppContext();
  const [isRepostModalOpen, setIsRepostModalOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const author = store.getUserById(post.authorId);
  const community = post.communityId ? store.communities.find(c => c.id === post.communityId) : undefined;
  const comments = store.getCommentsByPostId(post.id);

  const isModerator = community && author ? community.moderatorIds.includes(author.id) : false;
  const isSaved = currentUser?.savedPostIds?.includes(post.id);

  const marks = store.getMarkTogethersByPostId(post.id);
  const isMarked = currentUser ? marks.some(m => m.userId === currentUser.id) : false;

  const visibleMarkers = useMemo(() => {
    if (!currentUser) return [];
    
    return marks.map(mark => {
        const markerUser = store.getUserById(mark.userId);
        if (!markerUser) return null;

        // Always show your own mark
        if (markerUser.id === currentUser.id) return markerUser;
        
        // Check for mutual connection
        const currentUserFollowsMarker = currentUser.following?.includes(markerUser.id);
        const markerFollowsCurrentUser = markerUser.following?.includes(currentUser.id);
        
        if (currentUserFollowsMarker && markerFollowsCurrentUser) {
            return markerUser;
        }
        
        return null;
    }).filter((u): u is NonNullable<typeof u> => u !== null);
  }, [currentUser, marks, store]);

  const handleMarkTogetherToggle = (e: React.MouseEvent) => {
    e.preventDefault(); 
    if (!currentUser) {
        alert("You must be logged in to use MarkTogether.");
        return;
    }
    store.addOrRemoveMarkTogether(currentUser.id, post.id);
  };

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault(); 
    if (!currentUser) {
        alert("You must be logged in to save posts.");
        return;
    }
    if (isSaved) {
        store.unsavePost(currentUser.id, post.id);
    } else {
        store.savePost(currentUser.id, post.id);
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    if (!currentUser) return;
    store.addOrRemoveReaction(emoji, currentUser.id, post.id);
    setShowEmojiPicker(false);
  };

  const linkToPost = community
    ? `/c/${community.name}/posts/${post.id}`
    : `/users/${author?.username}/posts/${post.id}`;
    
  const PostTag = ({ text, colorClasses }: { text: string, colorClasses: string }) => (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mr-2 ${colorClasses}`}>
        {text}
    </span>
  );

  return (
    <>
    <div className="flex bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md hover:border-gray-500 dark:hover:border-gray-500 transition-all duration-200 mb-4">
      <VoteButtons targetId={post.id} />
      <div className="flex-grow p-2">
        <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center flex-wrap">
          {community && <Link to={`/c/${community.name}`} className="font-bold hover:underline">c/{community.name}</Link>}
          {community && <span className="mx-1">•</span>}
          <span>Posted by</span>
          <Link to={`/users/${author?.username}`} className="hover:underline inline-flex items-center gap-1 ml-1">
            {author?.profilePictureUrl ? (
                <img src={author.profilePictureUrl} className="w-4 h-4 rounded-full object-cover" alt={author.username} />
            ) : (
                <UserIcon className="w-4 h-4" />
            )}
            <span>u/{author?.username || 'unknown'}</span>
             {isModerator && <ModeratorShield className="w-3 h-3 text-green-500" title="Community Moderator" />}
          </Link>
          <span className="mx-1">•</span>
          <span>{timeAgo(post.createdAt)}</span>
        </div>
        
        <div className="my-1">
            <Link to={linkToPost} className="inline">
              <h3 className="text-lg font-bold inline">{post.title}</h3>
            </Link>
            {post.isNSFW && <PostTag text="NSFW" colorClasses="bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-200" />}
            {post.isSpoiler && <PostTag text="Spoiler" colorClasses="bg-purple-200 text-purple-800 dark:bg-purple-900 dark:text-purple-200" />}
            {post.flair && <PostTag text={post.flair} colorClasses="bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200" />}
        </div>
        
        <div className="text-sm mt-2">
            {post.repostOf && <RepostedFrom originalPostId={post.repostOf} />}

            {(post.isNSFW || post.isSpoiler) ? (
                <ContentSpoiler type={post.isNSFW ? 'NSFW' : 'Spoiler'}>
                    <div className="max-h-48 overflow-hidden">
                        {post.type === 'image' && <img src={post.imageUrl} alt={post.title} className="max-w-full rounded-md" />}
                        {post.type === 'link' && <a href={post.linkUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline">{post.linkUrl}</a>}
                        {post.type === 'text' && <p className="text-gray-700 dark:text-gray-300">{post.content}</p>}
                    </div>
                </ContentSpoiler>
            ) : (
                <div className="max-h-48 overflow-hidden">
                    {post.type === 'image' && <img src={post.imageUrl} alt={post.title} className="max-w-full rounded-md" />}
                    {post.type === 'link' && <a href={post.linkUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline">{post.linkUrl}</a>}
                    {post.type === 'text' && <p className="text-gray-700 dark:text-gray-300">{post.content}</p>}
                </div>
            )}
        </div>

        <div className="mt-2">
            {visibleMarkers.length > 0 && (
              <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mb-2">
                  <MarkTogetherIconFilled className="w-4 h-4 text-yellow-400" />
                  <span>
                      Marked by{' '}
                      {visibleMarkers.map((user, index) => (
                          <React.Fragment key={user.id}>
                              <Link to={`/users/${user.username}`} className="font-semibold hover:underline">{user.username}</Link>
                              {index < visibleMarkers.length - 1 && ', '}
                          </React.Fragment>
                      ))}
                  </span>
              </div>
            )}
            <ReactionsDisplay targetId={post.id} />
        </div>

        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400 font-semibold">
          {post.areCommentsDisabled ? (
            <div className="flex items-center gap-2 p-2 rounded-md text-gray-400 dark:text-gray-500">
                <CommentIcon className="w-5 h-5" />
                <span>Comments Disabled</span>
            </div>
          ) : (
            <Link to={linkToPost} className="flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded-md">
                <CommentIcon className="w-5 h-5" />
                <span>{comments.length} Comments</span>
            </Link>
          )}

           {currentUser && (
            <>
                <div className="relative">
                    <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded-md">
                        <ReactIcon className="w-5 h-5" />
                        <span>React</span>
                    </button>
                    {showEmojiPicker && <EmojiPicker onSelect={handleEmojiSelect} />}
                </div>
                <button onClick={handleMarkTogetherToggle} className="flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded-md">
                    {isMarked ? <MarkTogetherIconFilled className="w-5 h-5 text-yellow-400" /> : <MarkTogetherIcon className="w-5 h-5" />}
                    <span>Mark</span>
                </button>
                <button onClick={(e) => { e.preventDefault(); setIsRepostModalOpen(true); }} className="flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded-md">
                    <RepostIcon className="w-5 h-5" />
                    <span>Repost</span>
                </button>
                <button onClick={handleSaveToggle} className="flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded-md">
                    {isSaved ? <SaveIconFilled className="w-5 h-5" /> : <SaveIcon className="w-5 h-5" />}
                    <span>{isSaved ? 'Unsave' : 'Save'}</span>
                </button>
            </>
           )}
        </div>
      </div>
    </div>
    {isRepostModalOpen && <RepostModal post={post} isOpen={isRepostModalOpen} onClose={() => setIsRepostModalOpen(false)} />}
    </>
  );
}
export default PostCard;