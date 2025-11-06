import React, { useState, useEffect, useRef } from 'react';
import type { Comment as CommentType } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { timeAgo } from '../utils/helpers';
import { renderWithMentions } from '../constants';
import VoteButtons from './VoteButtons';
import { UserIcon } from '../constants';
import EmojiPicker from './EmojiPicker';
import ReactionsDisplay from './ReactionsDisplay';
import UserMentionSuggestions from './UserMentionSuggestions';

// FIX: Updated ModeratorShield to accept a `title` prop for accessibility.
const ModeratorShield = (props: React.SVGProps<SVGSVGElement> & { title?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24" fill="currentColor" {...props}>
      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
    </svg>
);


interface CommentProps {
  comment: CommentType;
  allComments: CommentType[];
}

const Comment: React.FC<CommentProps> = ({ comment, allComments }) => {
  const { store, currentUser } = useAppContext();
  const author = store.getUserById(comment.authorId);
  const post = store.getPostById(comment.postId);
  const community = post ? store.communities.find(c => c.id === post.communityId) : undefined;
  
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);


  const draftKey = `threadly-comment-draft-${comment.id}`;

  // Load draft on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft) {
      setReplyContent(savedDraft);
    }
  }, [draftKey]);

  // Save draft on change
  useEffect(() => {
    if (replyContent) {
      localStorage.setItem(draftKey, replyContent);
    } else {
      localStorage.removeItem(draftKey);
    }
  }, [replyContent, draftKey]);


  const nestedComments = allComments.filter(c => c.parentId === comment.id);

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !replyContent.trim()) return;
    store.createComment({
      content: replyContent,
      authorId: currentUser.id,
      postId: comment.postId,
      parentId: comment.id,
    });
    setReplyContent('');
    setIsReplying(false);
  };

  const handleEmojiSelect = (emoji: string) => {
    if (!currentUser) return;
    store.addOrRemoveReaction(emoji, currentUser.id, comment.id);
    setShowEmojiPicker(false);
  };

  const handleReplyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setReplyContent(text);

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
    if (!replyTextareaRef.current) return;
    const textarea = replyTextareaRef.current;
    const text = replyContent;
    const cursorPos = textarea.selectionStart;
    
    const textBeforeCursor = text.substring(0, cursorPos);
    const lastAt = textBeforeCursor.lastIndexOf('@');
    
    const newText = text.substring(0, lastAt) + `@${username} ` + text.substring(cursorPos);
    
    setReplyContent(newText);
    setMentionQuery('');

    // Set focus and cursor position after the inserted mention
    setTimeout(() => {
        textarea.focus();
        const newCursorPos = lastAt + username.length + 2;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const isModerator = community && author ? community.moderatorIds.includes(author.id) : false;

  return (
    <div className="ml-4 pl-4 border-l-2 border-gray-200 dark:border-gray-700 my-4">
      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-2">
        <span className="font-bold inline-flex items-center gap-1.5">
          {author?.profilePictureUrl ? (
            <img src={author.profilePictureUrl} className="w-5 h-5 rounded-full object-cover" alt={author.username} />
          ) : (
            <UserIcon className="w-5 h-5" />
          )}
          {author?.username || 'unknown'}
           {isModerator && <ModeratorShield className="w-3 h-3 text-green-500" title="Community Moderator" />}
        </span>
        <span className="text-gray-400 dark:text-gray-500">•</span>
        <span>{timeAgo(comment.createdAt)}</span>
      </div>
      <p className="text-sm mb-2 prose dark:prose-invert max-w-none">{renderWithMentions(comment.content, store)}</p>
      
      <ReactionsDisplay targetId={comment.id} />

      <div className="flex items-center gap-4 text-xs font-bold text-gray-500 dark:text-gray-400 mt-1">
        <VoteButtons targetId={comment.id} />
        <button onClick={() => setIsReplying(!isReplying)} className="hover:underline">Reply</button>
        {currentUser && (
            <div className="relative">
                <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="hover:underline">
                    React
                </button>
                {showEmojiPicker && <EmojiPicker onSelect={handleEmojiSelect} />}
            </div>
        )}
      </div>

      {isReplying && currentUser && (
        <form onSubmit={handleReplySubmit} className="mt-2 ml-4 relative">
          <UserMentionSuggestions
              query={mentionQuery}
              onSelect={handleMentionSelect}
              users={store.users}
          />
          <textarea
            ref={replyTextareaRef}
            value={replyContent}
            onChange={handleReplyChange}
            onBlur={() => setTimeout(() => setMentionQuery(''), 150)}
            className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
            rows={2}
            placeholder={`Replying to ${author?.username}`}
          />
          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={() => setIsReplying(false)} className="px-3 py-1 text-xs font-bold rounded-full text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600">Cancel</button>
            <button type="submit" className="px-3 py-1 text-xs font-bold rounded-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 hover:bg-slate-700 dark:hover:bg-slate-300 disabled:bg-slate-400 dark:disabled:bg-slate-600" disabled={!replyContent.trim()}>Reply</button>
          </div>
        </form>
      )}

      {nestedComments.map(nestedComment => (
        <Comment key={nestedComment.id} comment={nestedComment} allComments={allComments} />
      ))}
    </div>
  );
};

export default Comment;