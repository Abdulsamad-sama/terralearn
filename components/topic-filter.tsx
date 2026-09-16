'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Topic } from '@prisma/client';

interface TopicFilterProps {
  topics: Topic[];
}

export function TopicFilter({ topics }: TopicFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentTopic = searchParams.get('topic');

  const handleTopicClick = (topicSlug: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (topicSlug) {
      params.set('topic', topicSlug);
    } else {
      params.delete('topic');
    }
    router.push(`/explore?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-3 mb-[42px]">
      <button
        onClick={() => handleTopicClick(null)}
        className={`px-5 py-2.5 rounded-full font-bold text-sm transition-colors ${
          !currentTopic
            ? 'bg-ink text-white'
            : 'bg-paper text-muted hover:text-ink border border-line'
        }`}
      >
        All Topics
      </button>
      {topics.map((topic) => (
        <button
          key={topic.id}
          onClick={() => handleTopicClick(topic.slug)}
          className={`px-5 py-2.5 rounded-full font-bold text-sm transition-colors ${
            currentTopic === topic.slug
              ? 'bg-green text-ink'
              : 'bg-paper text-muted hover:text-ink border border-line'
          }`}
        >
          {topic.name}
        </button>
      ))}
    </div>
  );
}
