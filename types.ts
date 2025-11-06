export interface User {
  id: string;
  username: string;
  passwordHash: string; // In a real app, this would be a hash.
  createdAt: number;
  bio?: string;
  profilePictureUrl?: string;
  privacy?: 'public' | 'private';
  following?: string[];
  savedPostIds?: string[];
}

export type PostType = 'text' | 'image' | 'link';

export interface Post {
  id: string;
  type: PostType;
  title: string;
  content?: string;
  imageUrl?: string;
  linkUrl?: string;
  authorId: string;
  communityId?: string;
  createdAt: number;
  flair?: string;
  mentions?: string[];
  repostOf?: string; // ID of the original post
  areCommentsDisabled?: boolean;
  isNSFW?: boolean;
  isSpoiler?: boolean;
}

export interface Comment {
  id:string;
  content: string;
  authorId: string;
  postId: string;
  parentId?: string | null;
  createdAt: number;
  mentions?: string[];
}

export interface Community {
  id: string;
  name: string;
  description: string;
  creatorId: string;
  createdAt: number;
  memberIds: string[];
  bannerImageUrl?: string;
  rules?: string[];
  moderatorIds: string[];
  bannedUserIds?: string[];
}

export interface Vote {
  userId: string;
  value: 1 | -1;
}

export type Voteable = Post | Comment;

export interface Notification {
  id: string;
  recipientId: string;
  actorId: string;
  type: 'reply' | 'mention' | 'dm';
  target: {
    type: 'post' | 'comment' | 'conversation';
    id: string;
    title: string; // A snippet of the post title, comment content, or conversation
  };
  read: boolean;
  createdAt: number;
}

export interface Conversation {
    id: string;
    participantIds: string[];
    createdAt: number;
    lastMessageAt: number;
    lastReadTimestamps: { [userId: string]: number };
}

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    createdAt: number;
    isToolResult?: boolean;
}

export interface Reaction {
  id: string;
  emoji: string;
  userId: string;
  targetId: string; // Post or Comment ID
}

export interface MarkTogether {
  id: string;
  userId: string;
  postId: string;
  createdAt: number;
}

export type DataStore = {
  users: User[];
  communities: Community[];
  posts: Post[];
  comments: Comment[];
  votes: Record<string, Vote[]>; // Key is postId or commentId
  notifications: Notification[];
  conversations: Conversation[];
  messages: Message[];
  reactions: Reaction[];
  markTogethers: MarkTogether[];
};

export type SortOption = 'hot' | 'new' | 'top' | 'following';
export type CommentSortOption = 'top' | 'new';