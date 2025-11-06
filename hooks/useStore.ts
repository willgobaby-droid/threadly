import { useState, useEffect, useCallback } from 'react';
import type { DataStore, User, Community, Post, Comment, Vote, Notification, PostType, Conversation, Message, Reaction, MarkTogether } from '../types';

const LOCAL_STORAGE_KEY = 'threadly-data';

const getInitialData = (): DataStore => {
  // Seed data for first-time users
  const users: User[] = [
    { id: 'u1', username: 'admin', passwordHash: 'admin', createdAt: Date.now() - 86400000 * 3, bio: 'Just a humble administrator of this fine establishment.', profilePictureUrl: 'https://i.pravatar.cc/150?u=u1', privacy: 'public', following: ['u2'], savedPostIds: ['p2'] },
    { id: 'u2', username: 'sarah', passwordHash: '123', createdAt: Date.now() - 86400000 * 2, bio: 'React enthusiast and Tailwind CSS lover.', profilePictureUrl: 'https://i.pravatar.cc/150?u=u2', privacy: 'public', following: ['u1'], savedPostIds: [] },
  ];
  const communities: Community[] = [
    { id: 'c1', name: 'reactjs', description: 'A community for React developers.', creatorId: 'u1', createdAt: Date.now() - 86400000, memberIds: ['u1', 'u2'], bannerImageUrl: 'https://picsum.photos/seed/react/1200/200', rules: ['Be nice', 'No spam'], moderatorIds: ['u1'] },
    { id: 'c2', name: 'tailwindcss', description: 'Everything about Tailwind CSS.', creatorId: 'u2', createdAt: Date.now() - 86400000, memberIds: ['u1', 'u2'], bannerImageUrl: 'https://picsum.photos/seed/tailwind/1200/200', rules: ['Post only about Tailwind', 'Use code blocks for examples'], moderatorIds: ['u2'] },
  ];
  const posts: Post[] = [
    { id: 'p1', type: 'text', title: 'React Hooks are amazing!', content: 'I have been using hooks for a while now and they really simplify state management. Hey @sarah have you tried them?', authorId: 'u1', communityId: 'c1', createdAt: Date.now() - 3600000 * 5, flair: 'Discussion', mentions: ['u2'] },
    { id: 'p2', type: 'link', title: 'Official Tailwind CSS Docs', linkUrl: 'https://tailwindcss.com', authorId: 'u2', communityId: 'c2', createdAt: Date.now() - 3600000 * 2 },
    { id: 'p3', type: 'image', title: 'My new setup', imageUrl: 'https://picsum.photos/800/600', authorId: 'u1', communityId: 'c1', createdAt: Date.now() - 3600000, flair: 'Showcase' },
  ];
  const comments: Comment[] = [
    { id: 'cm1', content: 'Totally agree!', authorId: 'u2', postId: 'p1', parentId: null, createdAt: Date.now() - 3600000 * 4 },
    { id: 'cm2', content: 'Thanks for sharing!', authorId: 'u1', postId: 'p2', parentId: null, createdAt: Date.now() - 3600000 * 1 },
    { id: 'cm3', content: 'What monitor is that?', authorId: 'u2', postId: 'p3', parentId: null, createdAt: Date.now() - 1800000 },
    { id: 'cm4', content: 'It is a Dell Ultrasharp.', authorId: 'u1', postId: 'p3', parentId: 'cm3', createdAt: Date.now() - 900000 },
  ];
  const votes: Record<string, Vote[]> = {
    'p1': [{ userId: 'u2', value: 1 }],
    'p2': [{ userId: 'u1', value: 1 }],
    'p3': [{ userId: 'u2', value: 1 }],
    'cm1': [{ userId: 'u1', value: 1 }],
  };
  const notifications: Notification[] = [
    { id: 'n1', recipientId: 'u2', actorId: 'u1', type: 'mention', target: { type: 'post', id: 'p1', title: 'React Hooks are amazing!' }, read: true, createdAt: Date.now() - 3600000 * 5},
    { id: 'n2', recipientId: 'u1', actorId: 'u2', type: 'reply', target: { type: 'post', id: 'p1', title: 'React Hooks are amazing!' }, read: false, createdAt: Date.now() - 3600000 * 4},
  ];
  const reactions: Reaction[] = [
    { id: 'r1', emoji: '❤️', userId: 'u1', targetId: 'p1' },
    { id: 'r2', emoji: '👍', userId: 'u2', targetId: 'p1' },
    { id: 'r3', emoji: '😂', userId: 'u1', targetId: 'cm1' },
  ];
  return { users, communities, posts, comments, votes, notifications, conversations: [], messages: [], reactions, markTogethers: [] };
};


export default function useStore() {
  const [data, setData] = useState<DataStore>(() => {
    try {
      const item = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      const parsed = item ? JSON.parse(item) : getInitialData();
      // Ensure new data structures exist for users upgrading
      if (!parsed.conversations) parsed.conversations = [];
      if (!parsed.messages) parsed.messages = [];
      if (!parsed.reactions) parsed.reactions = [];
      if (!parsed.markTogethers) parsed.markTogethers = [];
      return parsed;
    } catch (error) {
      console.error(error);
      return getInitialData();
    }
  });

  useEffect(() => {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const findMentions = (text: string, authorId: string): string[] => {
    const mentionRegex = /@([a-zA-Z0-9_]+)/g;
    const mentions = new Set<string>();
    let match;
    while ((match = mentionRegex.exec(text)) !== null) {
        const user = getUserByUsername(match[1]);
        if (user && user.id !== authorId) {
            mentions.add(user.id);
        }
    }
    return Array.from(mentions);
  };
  
  // --- Notification Methods ---
  const createNotification = (notificationData: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    setData(prev => {
        // Avoid duplicate notifications (e.g. reply and mention in same comment)
        const existing = prev.notifications.find(n => 
            n.recipientId === notificationData.recipientId &&
            n.actorId === notificationData.actorId &&
            n.target.id === notificationData.target.id &&
            n.type === notificationData.type
        );
        if (existing) return prev;

        const newNotification: Notification = {
            ...notificationData,
            id: `n${Date.now()}`,
            createdAt: Date.now(),
            read: false,
        };
        return { ...prev, notifications: [newNotification, ...prev.notifications] };
    });
  };

  const getNotificationsByUserId = useCallback((userId: string) => {
    return data.notifications.filter(n => n.recipientId === userId).sort((a,b) => b.createdAt - a.createdAt);
  }, [data.notifications]);
  
  const markNotificationsAsRead = (userId: string, notificationIds: string[] | null = null) => {
    setData(prev => ({
        ...prev,
        notifications: prev.notifications.map(n => {
            if (n.recipientId === userId && (notificationIds === null || notificationIds.includes(n.id))) {
                return { ...n, read: true };
            }
            return n;
        })
    }));
  };

  // --- User methods ---
  const createUser = (username: string, passwordHash: string): User => {
    const newUser: User = { id: `u${Date.now()}`, username, passwordHash, createdAt: Date.now(), privacy: 'public', following: [], savedPostIds: [] };
    setData(prev => ({ ...prev, users: [...prev.users, newUser] }));
    return newUser;
  };
  const getUserById = useCallback((id: string) => data.users.find(u => u.id === id), [data.users]);
  const getUserByUsername = useCallback((username: string) => data.users.find(u => u.username.toLowerCase() === username.toLowerCase()), [data.users]);
  
  const updateUser = (userId: string, updates: Partial<Pick<User, 'username' | 'bio' | 'profilePictureUrl' | 'privacy'>>): User | null => {
    const userToUpdate = data.users.find(u => u.id === userId);
    if (!userToUpdate) return null;

    const updatedUser = { ...userToUpdate, ...updates };

    setData(prev => ({
        ...prev,
        users: prev.users.map(u => (u.id === userId ? updatedUser : u)),
    }));
    return updatedUser;
  };

  const followUser = (currentUserId: string, targetUserId: string) => {
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => {
        if (u.id === currentUserId) {
          const following = [...(u.following || []), targetUserId];
          return { ...u, following: Array.from(new Set(following)) };
        }
        return u;
      })
    }));
  };
  
  const unfollowUser = (currentUserId: string, targetUserId: string) => {
     setData(prev => ({
      ...prev,
      users: prev.users.map(u => {
        if (u.id === currentUserId) {
          const following = (u.following || []).filter(id => id !== targetUserId);
          return { ...u, following };
        }
        return u;
      })
    }));
  };

  const getFollowers = useCallback((userId: string) => {
      return data.users.filter(u => u.following?.includes(userId));
  }, [data.users]);

  const getFollowing = useCallback((userId: string) => {
    const user = data.users.find(u => u.id === userId);
    if (!user || !user.following) return [];
    return data.users.filter(u => user.following?.includes(u.id));
  }, [data.users]);

  const savePost = (userId: string, postId: string) => {
    setData(prev => ({
        ...prev,
        users: prev.users.map(u => {
            if (u.id === userId) {
                const saved = [...(u.savedPostIds || []), postId];
                return { ...u, savedPostIds: Array.from(new Set(saved)) };
            }
            return u;
        })
    }));
  };

  const unsavePost = (userId: string, postId: string) => {
    setData(prev => ({
        ...prev,
        users: prev.users.map(u => {
            if (u.id === userId) {
                const saved = (u.savedPostIds || []).filter(id => id !== postId);
                return { ...u, savedPostIds: saved };
            }
            return u;
        })
    }));
  };

  // --- Community methods ---
  const createCommunity = (name: string, description: string, creatorId: string): Community => {
    const newCommunity: Community = { id: `c${Date.now()}`, name, description, creatorId, createdAt: Date.now(), memberIds: [creatorId], moderatorIds: [creatorId], rules: [], bannerImageUrl: '' };
    setData(prev => ({ ...prev, communities: [...prev.communities, newCommunity] }));
    return newCommunity;
  };

  const updateCommunity = (communityId: string, updates: Partial<Community>): Community | null => {
    setData(prev => {
        const communityToUpdate = prev.communities.find(c => c.id === communityId);
        if (!communityToUpdate) return prev;
        
        const updatedCommunity = { ...communityToUpdate, ...updates };

        return {
            ...prev,
            communities: prev.communities.map(c => (c.id === communityId ? updatedCommunity : c)),
        };
    });
    return data.communities.find(c => c.id === communityId) || null;
  };

  const getCommunityByName = useCallback((name: string) => data.communities.find(c => c.name.toLowerCase() === name.toLowerCase()), [data.communities]);
  const getAllCommunities = () => data.communities;

  const joinCommunity = (communityId: string, userId: string) => {
    setData(prev => ({
      ...prev,
      communities: prev.communities.map(c => {
        if (c.id === communityId && !c.memberIds.includes(userId) && !c.bannedUserIds?.includes(userId)) {
          return { ...c, memberIds: [...c.memberIds, userId] };
        }
        return c;
      })
    }));
  };

  const leaveCommunity = (communityId: string, userId: string) => {
    setData(prev => ({
      ...prev,
      communities: prev.communities.map(c => {
        if (c.id === communityId) {
          return { ...c, memberIds: c.memberIds.filter(id => id !== userId) };
        }
        return c;
      })
    }));
  };
  
  const banUserFromCommunity = (communityId: string, userId: string) => {
    setData(prev => ({
        ...prev,
        communities: prev.communities.map(c => {
            if (c.id === communityId) {
                const banned = [...(c.bannedUserIds || []), userId];
                const members = c.memberIds.filter(id => id !== userId);
                return { ...c, bannedUserIds: Array.from(new Set(banned)), memberIds: members };
            }
            return c;
        })
    }));
  };

  const unbanUserFromCommunity = (communityId: string, userId: string) => {
    setData(prev => ({
        ...prev,
        communities: prev.communities.map(c => {
            if (c.id === communityId) {
                const banned = (c.bannedUserIds || []).filter(id => id !== userId);
                return { ...c, bannedUserIds: banned };
            }
            return c;
        })
    }));
  };
  
  // --- Post methods ---
  const createPost = (postData: Omit<Post, 'id' | 'createdAt' | 'mentions'>): Post => {
    const mentions = findMentions(postData.content || '', postData.authorId);
    const newPost: Post = { ...postData, id: `p${Date.now()}`, createdAt: Date.now(), mentions };
    
    mentions.forEach(userId => {
        createNotification({
            recipientId: userId,
            actorId: newPost.authorId,
            type: 'mention',
            target: { type: 'post', id: newPost.id, title: newPost.title }
        });
    });

    setData(prev => ({ ...prev, posts: [newPost, ...prev.posts] }));
    return newPost;
  };

  const updatePost = (postId: string, updates: Partial<Post>): Post | null => {
    const postToUpdate = data.posts.find(p => p.id === postId);
    if (!postToUpdate) return null;

    const mentions = findMentions(updates.content || '', postToUpdate.authorId);
    const updatedPost = { ...postToUpdate, ...updates, mentions };
    
    // Notify new mentions
    mentions.forEach(userId => {
        if (!postToUpdate.mentions?.includes(userId)) {
             createNotification({
                recipientId: userId,
                actorId: updatedPost.authorId,
                type: 'mention',
                target: { type: 'post', id: updatedPost.id, title: updatedPost.title }
            });
        }
    });

    setData(prev => ({
        ...prev,
        posts: prev.posts.map(p => (p.id === postId ? updatedPost : p)),
    }));
    return updatedPost;
  };

  const deletePost = (postId: string) => {
    setData(prev => {
        const postToDelete = prev.posts.find(p => p.id === postId);
        if (!postToDelete) return prev;
        
        const commentsToDelete = prev.comments.filter(c => c.postId === postId);
        const commentIdsToDelete = commentsToDelete.map(c => c.id);

        const newVotes = { ...prev.votes };
        delete newVotes[postId];
        commentIdsToDelete.forEach(id => delete newVotes[id]);

        const targetIdsToDelete = [postId, ...commentIdsToDelete];

        return {
            ...prev,
            posts: prev.posts.filter(p => p.id !== postId),
            comments: prev.comments.filter(c => c.postId !== postId),
            votes: newVotes,
            notifications: prev.notifications.filter(n => n.target.id !== postId),
            reactions: prev.reactions.filter(r => !targetIdsToDelete.includes(r.targetId)),
            markTogethers: prev.markTogethers.filter(m => m.postId !== postId),
        };
    });
  };

  const getPostById = useCallback((id: string) => data.posts.find(p => p.id === id), [data.posts]);
  const getPostsByCommunityId = useCallback((communityId: string) => data.posts.filter(p => p.communityId === communityId), [data.posts]);
  const getPostsByAuthorId = useCallback((authorId: string) => data.posts.filter(p => p.authorId === authorId), [data.posts]);
  const getAllPosts = () => data.posts;
  
  // --- Comment methods ---
  const createComment = (commentData: Omit<Comment, 'id' | 'createdAt' | 'mentions'>): Comment => {
    const mentions = findMentions(commentData.content, commentData.authorId);
    const newComment: Comment = { ...commentData, id: `cm${Date.now()}`, createdAt: Date.now(), mentions };
    
    const post = getPostById(newComment.postId);
    if (post) {
      // Mention notifications
      mentions.forEach(userId => {
        createNotification({
            recipientId: userId,
            actorId: newComment.authorId,
            type: 'mention',
            target: { type: 'comment', id: newComment.id, title: post.title }
        });
      });
      // Reply notification
      let replyRecipientId: string | undefined;
      if (newComment.parentId) {
          const parentComment = getCommentById(newComment.parentId);
          replyRecipientId = parentComment?.authorId;
      } else {
          replyRecipientId = post.authorId;
      }

      if (replyRecipientId && replyRecipientId !== newComment.authorId) {
          createNotification({
              recipientId: replyRecipientId,
              actorId: newComment.authorId,
              type: 'reply',
              target: { type: 'post', id: post.id, title: post.title }
          });
      }
    }

    setData(prev => ({ ...prev, comments: [...prev.comments, newComment] }));
    return newComment;
  };
  const getCommentsByPostId = useCallback((postId: string) => data.comments.filter(c => c.postId === postId), [data.comments]);
  const getCommentById = useCallback((commentId: string) => data.comments.find(c => c.id === commentId), [data.comments]);
  
  // --- Vote methods ---
  const getVotes = useCallback((id: string) => data.votes[id] || [], [data.votes]);
  const addVote = (targetId: string, userId: string, value: 1 | -1) => {
    setData(prev => {
      const newVotes = { ...prev.votes };
      const currentVotes = newVotes[targetId] || [];
      const existingVoteIndex = currentVotes.findIndex(v => v.userId === userId);

      if (existingVoteIndex > -1) {
        if (currentVotes[existingVoteIndex].value === value) {
          // User clicks the same vote button again, remove vote
          newVotes[targetId] = currentVotes.filter(v => v.userId !== userId);
        } else {
          // User changes vote
          currentVotes[existingVoteIndex].value = value;
          newVotes[targetId] = [...currentVotes];
        }
      } else {
        // New vote
        newVotes[targetId] = [...currentVotes, { userId, value }];
      }
      return { ...prev, votes: newVotes };
    });
  };

  // --- Reaction methods ---
  const getReactionsByTargetId = useCallback((targetId: string) => {
    return data.reactions.filter(r => r.targetId === targetId);
  }, [data.reactions]);

  const addOrRemoveReaction = (emoji: string, userId: string, targetId: string) => {
    setData(prev => {
        const existingReaction = prev.reactions.find(
            r => r.emoji === emoji && r.userId === userId && r.targetId === targetId
        );

        if (existingReaction) {
            // Remove reaction
            return {
                ...prev,
                reactions: prev.reactions.filter(r => r.id !== existingReaction.id)
            };
        } else {
            // Add reaction
            const newReaction: Reaction = {
                id: `r${Date.now()}`,
                emoji,
                userId,
                targetId,
            };
            return { ...prev, reactions: [...prev.reactions, newReaction] };
        }
    });
  };

  // --- MarkTogether Methods ---
  const getMarkTogethersByPostId = useCallback((postId: string) => {
    return data.markTogethers.filter(m => m.postId === postId);
  }, [data.markTogethers]);

  const addOrRemoveMarkTogether = (userId: string, postId: string) => {
    setData(prev => {
        const existingMark = prev.markTogethers.find(
            m => m.userId === userId && m.postId === postId
        );

        if (existingMark) {
            // Remove mark
            return {
                ...prev,
                markTogethers: prev.markTogethers.filter(m => m.id !== existingMark.id)
            };
        } else {
            // Add mark
            const newMark: MarkTogether = {
                id: `mt${Date.now()}`,
                userId,
                postId,
                createdAt: Date.now(),
            };
            return { ...prev, markTogethers: [...prev.markTogethers, newMark] };
        }
    });
  };

  // --- DM Methods ---
  const startOrGetConversation = (userId1: string, userId2: string): Conversation => {
    const existingConversation = data.conversations.find(c => 
        c.participantIds.length === 2 &&
        c.participantIds.includes(userId1) &&
        c.participantIds.includes(userId2)
    );
    if (existingConversation) return existingConversation;

    const now = Date.now();
    const newConversation: Conversation = {
        id: `conv${now}`,
        participantIds: [userId1, userId2],
        createdAt: now,
        lastMessageAt: now,
        lastReadTimestamps: { [userId1]: now, [userId2]: now },
    };
    setData(prev => ({ ...prev, conversations: [...prev.conversations, newConversation] }));
    return newConversation;
  };

  const getConversationsForUser = useCallback((userId: string) => {
    return data.conversations
      .filter(c => c.participantIds.includes(userId))
      .sort((a,b) => b.lastMessageAt - a.lastMessageAt);
  }, [data.conversations]);

  const getConversationById = useCallback((conversationId: string) => {
      return data.conversations.find(c => c.id === conversationId);
  }, [data.conversations]);

  const getMessagesByConversationId = useCallback((conversationId: string) => {
    return data.messages
      .filter(m => m.conversationId === conversationId)
      .sort((a,b) => a.createdAt - b.createdAt);
  }, [data.messages]);
  
  const getLatestMessageForConversation = useCallback((conversationId: string) => {
    const messages = getMessagesByConversationId(conversationId);
    return messages[messages.length - 1];
  }, [getMessagesByConversationId]);

  const sendMessage = (senderId: string, conversationId: string, content: string): Message => {
    const now = Date.now();
    const newMessage: Message = {
        id: `msg${now}`,
        conversationId,
        senderId,
        content,
        createdAt: now,
    };

    setData(prev => {
        const conversations = prev.conversations.map(c => 
            c.id === conversationId ? { ...c, lastMessageAt: now, lastReadTimestamps: { ...c.lastReadTimestamps, [senderId]: now } } : c
        );
        return { ...prev, messages: [...prev.messages, newMessage], conversations };
    });

    const conversation = getConversationById(conversationId);
    const recipient = conversation?.participantIds.find(id => id !== senderId);
    if (recipient) {
        createNotification({
            recipientId: recipient,
            actorId: senderId,
            type: 'dm',
            target: { type: 'conversation', id: conversationId, title: content.substring(0, 50) }
        });
    }

    return newMessage;
  };

  const addToolResultMessage = (conversationId: string, content: string): Message => {
    const now = Date.now();
    const newMessage: Message = {
        id: `msg${now}`,
        conversationId,
        senderId: 'system', // Special ID for tool messages
        content,
        createdAt: now,
        isToolResult: true,
    };

    setData(prev => {
        const conversations = prev.conversations.map(c => 
            c.id === conversationId ? { ...c, lastMessageAt: now } : c
        );
        return { ...prev, messages: [...prev.messages, newMessage], conversations };
    });
    return newMessage;
  };
  
  const markConversationAsRead = (userId: string, conversationId: string) => {
    setData(prev => ({
        ...prev,
        conversations: prev.conversations.map(c => 
            c.id === conversationId ? { ...c, lastReadTimestamps: { ...c.lastReadTimestamps, [userId]: Date.now() } } : c
        )
    }));
  };

  return {
    ...data,
    createUser,
    getUserById,
    getUserByUsername,
    updateUser,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    savePost,
    unsavePost,
    createCommunity,
    updateCommunity,
    getCommunityByName,
    getAllCommunities,
    joinCommunity,
    leaveCommunity,
    banUserFromCommunity,
    unbanUserFromCommunity,
    createPost,
    updatePost,
    deletePost,
    getPostById,
    getPostsByCommunityId,
    getPostsByAuthorId,
    getAllPosts,
    createComment,
    getCommentsByPostId,
    getCommentById,
    getVotes,
    addVote,
    getReactionsByTargetId,
    addOrRemoveReaction,
    getMarkTogethersByPostId,
    addOrRemoveMarkTogether,
    getNotificationsByUserId,
    markNotificationsAsRead,
    startOrGetConversation,
    getConversationsForUser,
    getConversationById,
    getMessagesByConversationId,
    getLatestMessageForConversation,
    sendMessage,
    addToolResultMessage,
    markConversationAsRead,
  };
}