import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { timeAgo, getVoteCount } from '../utils/helpers';
import { renderWithMentions, ReactIcon, SaveIcon, SaveIconFilled, RepostIcon } from '../constants';
import VoteButtons from '../components/VoteButtons';
import CommentComponent from '../components/Comment';
import { summarizeContent } from '../services/geminiService';
import { CommentSortOption, Post } from '../types';
import RepostModal from '../components/RepostModal';
import ReactionsDisplay from '../components/ReactionsDisplay';
import EmojiPicker from '../components/EmojiPicker';
import UserMentionSuggestions from '../components/UserMentionSuggestions';

const RepostedFrom = ({ originalPost }: { originalPost: Post }) => {
    const { store } = useAppContext();
    const author = store.getUserById(originalPost.authorId);
    const community = originalPost.communityId ? store.communities.find(c => c.id === originalPost.communityId) : null;
    
    const linkToPost = community
        ? `/c/${community.name}/posts/${originalPost.id}`
        : `/users/${author?.username}/posts/${originalPost.id}`;

    return (
        <div className="border border-gray-300 dark:border-gray-600 rounded-md p-3 my-4 bg-gray-50 dark:bg-gray-900">
            <p className="text-sm font-bold mb-2">Crossposted from:</p>
            <Link to={linkToPost} className="block border border-gray-300 dark:border-gray-700 rounded-md p-2 mt-2 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800">
                <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center flex-wrap">
                    {community && <span className="font-bold">c/{community.name}</span>}
                    {community && <span className="mx-1">•</span>}
                    <span>Posted by u/{author?.username || 'unknown'}</span>
                    <span className="mx-1">•</span>
                    <span>{timeAgo(originalPost.createdAt)}</span>
                </div>
                <h4 className="font-bold text-sm my-1">{originalPost.title}</h4>
                <div className="max-h-24 overflow-hidden text-xs mt-1">
                  {originalPost.type === 'image' && <img src={originalPost.imageUrl} alt={originalPost.title} className="max-w-full h-auto rounded-sm" />}
                  {originalPost.type === 'text' && <p className="text-gray-700 dark:text-gray-300">{originalPost.content}</p>}
                </div>
            </Link>
        </div>
    );
}

export default function PostPage() {
  const { postId } = useParams<{ postId: string }>();
  const { store, currentUser } = useAppContext();
  const navigate = useNavigate();
  const [commentContent, setCommentContent] = useState('');
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [commentSort, setCommentSort] = useState<CommentSortOption>('top');
  const [isRepostModalOpen, setIsRepostModalOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const commentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const post = postId ? store.getPostById(postId) : undefined;
  const author = post ? store.getUserById(post.authorId) : undefined;
  const community = post?.communityId ? store.communities.find(c => c.id === post.communityId) : undefined;
  const allComments = post ? store.getCommentsByPostId(post.id) : [];
  const originalPost = post?.repostOf ? store.getPostById(post.repostOf) : undefined;
  const isBanned = currentUser && community && community.bannedUserIds?.includes(currentUser.id);

  const draftKey = useMemo(() => (post ? `threadly-comment-draft-${post.id}` : null), [post]);

  // Load draft on mount
  useEffect(() => {
    if (draftKey) {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft) {
        setCommentContent(savedDraft);
      }
    }
  }, [draftKey]);

  // Save draft on change
  useEffect(() => {
    if (draftKey) {
      if (commentContent) {
        localStorage.setItem(draftKey, commentContent);
      } else {
        localStorage.removeItem(draftKey);
      }
    }
  }, [commentContent, draftKey]);

  const sortedComments = useMemo(() => {
      const commentsCopy = [...allComments];
      if (commentSort === 'top') {
          return commentsCopy.sort((a,b) => getVoteCount(store.getVotes(b.id)) - getVoteCount(store.getVotes(a.id)));
      }
      return commentsCopy.sort((a,b) => b.createdAt - a.createdAt);
  }, [allComments, commentSort, store]);

  const rootComments = sortedComments.filter(c => !c.parentId);

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !commentContent.trim() || !post) return;
    store.createComment({
      content: commentContent,
      authorId: currentUser.id,
      postId: post.id,
      parentId: null,
    });
    setCommentContent('');
  };
  
  const handleSummarize = async () => {
    if(!post || !post.content) return;
    setIsSummarizing(true);
    setSummary('');
    const result = await summarizeContent(post.content);
    setSummary(result);
    setIsSummarizing(false);
  };

  const handleDelete = () => {
      if (post && window.confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
          store.deletePost(post.id);
          if (community) {
              navigate(`/c/${community.name}`);
          } else if (author) {
              navigate(`/users/${author.username}`);
          } else {
              navigate('/');
          }
      }
  }

  const handleSaveToggle = () => {
    if (!currentUser || !post) {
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
    if (!currentUser || !post) return;
    store.addOrRemoveReaction(emoji, currentUser.id, post.id);
    setShowEmojiPicker(false);
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setCommentContent(text);

    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = text.substring(0, cursorPos);
    const lastAtMatch = textBeforeCursor.match(/@(\w*)$/);

    if (lastAtMatch) {
        setMentionQuery(lastAtMatch[1]);
    } else {
        setMentionQuery('');
    }
  };

  const handleMentionSelect = (username: string) => {
    if (!commentTextareaRef.current) return;
    const textarea = commentTextareaRef.current;
    const text = commentContent;
    const cursorPos = textarea.selectionStart;
    
    const textBeforeCursor = text.substring(0, cursorPos);
    const lastAt = textBeforeCursor.lastIndexOf('@');
    
    const newText = text.substring(0, lastAt) + `@${username} ` + text.substring(cursorPos);
    
    setCommentContent(newText);
    setMentionQuery('');

    // Set focus and cursor position after the inserted mention
    setTimeout(() => {
        textarea.focus();
        const newCursorPos = lastAt + username.length + 2;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };


  if (!post) {
    return <div className="text-center p-8">Post not found.</div>;
  }
  
  const isAuthor = currentUser?.id === post.authorId;
  const isSaved = currentUser?.savedPostIds?.includes(post.id);
  const editLink = community ? `/c/${community.name}/posts/${post.id}/edit` : `/users/${author?.username}/posts/${post.id}/edit`;
  
  const PostTag = ({ text, colorClasses }: { text: string, colorClasses: string }) => (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ml-2 align-middle ${colorClasses}`}>
        {text}
    </span>
  );

  return (
    <>
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
      <div className="flex">
        <VoteButtons targetId={post.id} />
        <div className="flex-grow">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {community && <Link to={`/c/${community.name}`} className="font-bold hover:underline">c/{community.name}</Link>}
            {community && <span className="mx-1">•</span>}
            <span>Posted by <Link to={`/users/${author?.username}`} className="hover:underline">u/{author?.username || 'unknown'}</Link></span>
            <span className="mx-1">•</span>
            <span>{timeAgo(post.createdAt)}</span>
          </div>
          <h1 className="text-2xl font-bold my-2">
            {post.title}
            {post.isNSFW && <PostTag text="NSFW" colorClasses="bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-200" />}
            {post.isSpoiler && <PostTag text="Spoiler" colorClasses="bg-purple-200 text-purple-800 dark:bg-purple-900 dark:text-purple-200" />}
          </h1>
          
          {originalPost && <RepostedFrom originalPost={originalPost} />}

          <div className="text-sm mt-4 prose dark:prose-invert max-w-none break-words">
            {post.type === 'text' && <p>{renderWithMentions(post.content, store)}</p>}
            {post.type === 'image' && <img src={post.imageUrl} alt={post.title} className="max-w-full rounded-md" />}
            {post.type === 'link' && <a href={post.linkUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline">{post.linkUrl}</a>}
          </div>
          {post.type === 'text' && post.content && post.content.length > 200 && (
             <div className="mt-4">
                <button onClick={handleSummarize} disabled={isSummarizing} className="text-xs bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50">
                    {isSummarizing ? 'Summarizing...' : '✨ Summarize with Gemini'}
                </button>
                {summary && (
                    <div className="mt-2 p-3 bg-gray-100 dark:bg-gray-900 border border-dashed border-gray-300 dark:border-gray-600 rounded-md">
                        <p className="text-sm font-bold">TL;DR:</p>
                        <p className="text-sm mt-1">{summary}</p>
                    </div>
                )}
             </div>
          )}

          <div className="mt-4">
            <ReactionsDisplay targetId={post.id} />
          </div>

          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-500 dark:text-gray-400">
              {currentUser && (
                <>
                    <div className="relative">
                        <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="flex items-center gap-2 p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md">
                            <ReactIcon className="w-5 h-5" />
                            <span>React</span>
                        </button>
                        {showEmojiPicker && <EmojiPicker onSelect={handleEmojiSelect} />}
                    </div>
                    <button onClick={handleSaveToggle} className="flex items-center gap-2 p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md">
                        {isSaved ? <SaveIconFilled className="w-5 h-5" /> : <SaveIcon className="w-5 h-5" />}
                        <span>{isSaved ? 'Unsave' : 'Save'}</span>
                    </button>
                    <button onClick={() => setIsRepostModalOpen(true)} className="flex items-center gap-2 p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md">
                        <RepostIcon className="w-5 h-5" />
                        <span>Repost</span>
                    </button>
                </>
              )}
              {isAuthor && (
                <>
                  <Link to={editLink} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md">Edit</Link>
                  <button onClick={handleDelete} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-red-500">Delete</button>
                </>
              )}
          </div>
        </div>
      </div>

      <div className="mt-6">
        {post.areCommentsDisabled ? (
            <div className="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-md">
                <p className="text-sm font-semibold">Comments are disabled for this post.</p>
            </div>
        ) : (
        <>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">{allComments.length} Comments</h3>
                <div className="flex items-center gap-2 text-xs font-bold">
                    <span>Sort by:</span>
                    <button onClick={() => setCommentSort('top')} className={commentSort === 'top' ? 'text-slate-800 dark:text-slate-200' : 'text-gray-500'}>Top</button>
                    <button onClick={() => setCommentSort('new')} className={commentSort === 'new' ? 'text-slate-800 dark:text-slate-200' : 'text-gray-500'}>New</button>
                </div>
            </div>
            {isBanned ? (
                 <p className="text-sm text-center p-4 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 rounded-md">You are banned from commenting in this community.</p>
            ) : currentUser ? (
              <form onSubmit={handleCommentSubmit} className="mb-6 relative">
                <UserMentionSuggestions
                    query={mentionQuery}
                    onSelect={handleMentionSelect}
                    users={store.users}
                />
                <textarea
                  ref={commentTextareaRef}
                  value={commentContent}
                  onChange={handleCommentChange}
                  onBlur={() => setTimeout(() => setMentionQuery(''), 150)}
                  className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
                  rows={3}
                  placeholder="Add a comment"
                />
                <div className="flex justify-end mt-2">
                  <button type="submit" className="px-4 py-2 text-sm font-bold rounded-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 hover:bg-slate-700 dark:hover:bg-slate-300 disabled:bg-slate-400 dark:disabled:bg-slate-600" disabled={!commentContent.trim()}>Comment</button>
                </div>
              </form>
            ) : (
              <p className="text-sm text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-md">Log in to leave a comment.</p>
            )}
            <div>
              {rootComments.map(comment => (
                <CommentComponent key={comment.id} comment={comment} allComments={sortedComments} />
              ))}
            </div>
        </>
        )}
      </div>
    </div>
    {isRepostModalOpen && <RepostModal post={post} isOpen={isRepostModalOpen} onClose={() => setIsRepostModalOpen(false)} />}
    </>
  );
}