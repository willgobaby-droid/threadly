
import React from 'react';
import { useAppContext } from '../contexts/AppContext';
import { getVoteCount } from '../utils/helpers';
import { UpvoteIcon, DownvoteIcon } from '../constants';

interface VoteButtonsProps {
  targetId: string;
}

export default function VoteButtons({ targetId }: VoteButtonsProps) {
  // FIX: `addVote` is a method on the `store` object, not directly on the context.
  const { currentUser, store } = useAppContext();
  const votes = store.getVotes(targetId);
  const voteCount = getVoteCount(votes);
  const userVote = currentUser ? votes.find(v => v.userId === currentUser.id)?.value : undefined;

  const handleVote = (value: 1 | -1) => {
    if (!currentUser) {
      alert("You must be logged in to vote.");
      return;
    }
    store.addVote(targetId, currentUser.id, value);
  };

  return (
    <div className="flex flex-col items-center pr-4">
      <button onClick={() => handleVote(1)} className={`p-1 rounded-md ${userVote === 1 ? 'text-orange-500' : 'text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
        <UpvoteIcon className="w-6 h-6" />
      </button>
      <span className="font-bold text-sm my-1">{voteCount}</span>
      <button onClick={() => handleVote(-1)} className={`p-1 rounded-md ${userVote === -1 ? 'text-indigo-500' : 'text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
        <DownvoteIcon className="w-6 h-6" />
      </button>
    </div>
  );
}