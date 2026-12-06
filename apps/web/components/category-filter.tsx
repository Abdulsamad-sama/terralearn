'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import type { Category } from '@/payload-types';

interface CategoryFilterProps {
  categories: Category[];
}

export function CategoryFilter({ categories }: CategoryFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get('category');

  const handleCategoryClick = (categorySlug: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (categorySlug) {
      params.set('category', categorySlug);
    } else {
      params.delete('category');
    }
    const query = params.toString();
    router.push(query ? `/explore?${query}` : '/explore');
  };

  return (
    <nav className="mb-10 flex flex-wrap gap-3" aria-label="Content categories">
      <Button
        type="button"
        variant={currentCategory ? 'outline' : 'default'}
        aria-pressed={!currentCategory}
        onClick={() => handleCategoryClick(null)}
      >
        All Categories
      </Button>
      {categories.map((category) => {
        const isActive = currentCategory === category.slug;
        return (
          <Button
            key={category.id}
            type="button"
            variant={isActive ? 'default' : 'outline'}
            aria-pressed={isActive}
            onClick={() => handleCategoryClick(category.slug)}
          >
            {category.name}
          </Button>
        );
      })}
    </nav>
  );
}
