import React, { useMemo } from 'react';
import { useAppContext } from '../contexts/AppContext';

interface ReactionsDisplayProps {
  targetId: string;
}

export default function ReactionsDisplay({ targetId }: ReactionsDisplayProps) {
  const { store, currentUser } = useAppContext();
  const reactions = store.getReactionsByTargetId(targetId);

  const groupedReactions = useMemo(() => {
    const groups: { [emoji: string]: { count: number; userReacted: boolean } } = {};
    for (const reaction of reactions) {
      if (!groups[reaction.emoji]) {
        groups[reaction.emoji] = { count: 0, userReacted: false };
      }
      groups[reaction.emoji].count++;
      if (currentUser && reaction.userId === currentUser.id) {
        groups[reaction.emoji].userReacted = true;
      }
    }
    return Object.entries(groups).sort(([, a], [, b]) => b.count - a.count);
  }, [reactions, currentUser]);

  const handleReactionClick = (emoji: string) => {
    if (!currentUser) {
      alert("You must be logged in to react.");
      return;
    }
    store.addOrRemoveReaction(emoji, currentUser.id, targetId);
  };

  if (groupedReactions.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {groupedReactions.map(([emoji, data]) => (
        <button
          key={emoji}
          onClick={() => handleReactionClick(emoji)}
          className={`flex items-center gap-1.5 px-2 py-1 text-sm border rounded-full transition-colors ${
            data.userReacted
              ? 'bg-indigo-100 dark:bg-indigo-900/50 border-indigo-500 text-indigo-700 dark:text-indigo-300'
              : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
          aria-pressed={data.userReacted}
        >
          <span className="text-base">{emoji}</span>
          <span className="font-semibold">{data.count}</span>
        </button>
      ))}
    </div>
  );
}