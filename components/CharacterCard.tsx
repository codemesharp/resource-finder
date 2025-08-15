// components/CharacterCard.tsx
'use client';

import Link from 'next/link';
import FavoriteButton from './FavoriteButton';
import { Character } from '@/types/product';

export default function CharacterCard({ c }: { c: Character }) {
  return (
    <Link
      href={`/characters/${c.id}`}
      className="block border rounded-lg p-4 shadow hover:shadow-lg transition-shadow text-left"
    >
      <img
        src={c.image}
        alt={c.name}
        className="w-full h-48 object-cover rounded"
      />
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{c.name}</h3>
          <p className="text-sm text-gray-600">
            {c.status} — {c.species}
          </p>
        </div>
        <FavoriteButton id={c.id} />
      </div>
    </Link>
  );
}
