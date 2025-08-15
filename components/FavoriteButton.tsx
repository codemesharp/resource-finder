// components/FavoriteButton.tsx
'use client';

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { getFavorites, toggleFavorite } from '@/lib/favorites';

export default function FavoriteButton({
  id,
  size = 18,
}: {
  id: number;
  size?: number;
}) {
  const [isFav, setIsFav] = useState<boolean>(false);

  useEffect(() => {
    setIsFav(getFavorites().has(id));
  }, [id]);

  const onToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault(); // safe in cards/links
    const next = toggleFavorite(id);
    setIsFav(next.has(id));
  };

  return (
    <button
      aria-pressed={isFav}
      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
      onClick={onToggle}
      className={`inline-flex items-center gap-1 px-2 py-1 rounded border transition
        ${
          isFav
            ? 'bg-red-50 border-red-200 text-red-600'
            : 'bg-white border-gray-200 text-gray-700'
        }
        hover:shadow-sm`}
    >
      <Heart size={size} className={isFav ? 'fill-current' : ''} />
      <span className="text-sm">{isFav ? 'Favorited' : 'Favorite'}</span>
    </button>
  );
}
