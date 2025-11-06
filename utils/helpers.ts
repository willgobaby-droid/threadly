
import { Post, Vote } from '../types';

export function timeAgo(timestamp: number): string {
  const now = Date.now();
  const seconds = Math.floor((now - timestamp) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + "y";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + "mo";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + "d";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + "h";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "m";
  return Math.floor(seconds) + "s";
}

export function getVoteCount(votes: Vote[] | undefined): number {
  if (!votes) return 0;
  return votes.reduce((acc, vote) => acc + vote.value, 0);
}

export function calculateHotness(post: Post, votes: Vote[] | undefined): number {
  const score = getVoteCount(votes);
  const order = Math.log10(Math.max(Math.abs(score), 1));
  const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
  // Reddit's epoch is 2005-12-08 07:46:43
  const seconds = (post.createdAt - 1134028003000) / 1000;
  return sign * order + seconds / 45000;
}
