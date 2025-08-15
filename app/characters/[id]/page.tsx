'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getCharacterById } from '@/services/productService';
import FavoriteButton from '@/components/FavoriteButton';
import { getNote, setNote } from '@/lib/favorites';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CharacterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['character', id],
    queryFn: ({ signal }) => getCharacterById(id, signal),
    staleTime: 60_000,
  });

  const [note, setLocalNote] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (id) setLocalNote(getNote(Number(id)));
  }, [id]);

  const onSaveNote = () => {
    if (!note.trim()) return;
    setNote(Number(id), note.trim());
  };

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <div className="max-w-5xl mx-auto px-4 pt-28 pb-12">
        <div className="mb-6">
          <Link href="/" className="text-indigo-600 hover:underline">
            &larr; Back to list
          </Link>
        </div>

        {isLoading && <p className="text-gray-600">Loading…</p>}
        {isError && (
          <div>
            <p className="text-red-600">
              {(error as any)?.message || 'Failed to load character'}
            </p>
            <button
              onClick={() => refetch()}
              className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded"
            >
              Retry
            </button>
          </div>
        )}

        {data && (
          <article className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <img
              src={data.image}
              alt={data.name}
              className="w-full rounded-lg shadow"
            />
            <div className="text-left">
              <h1 className="text-3xl font-bold mb-2">{data.name}</h1>
              <p className="text-gray-700 mb-1">
                <span className="font-semibold">Status:</span> {data.status}
              </p>
              <p className="text-gray-700 mb-1">
                <span className="font-semibold">Species:</span> {data.species}
              </p>
              {data.gender && (
                <p className="text-gray-700 mb-1">
                  <span className="font-semibold">Gender:</span> {data.gender}
                </p>
              )}
              {data.origin?.name && (
                <p className="text-gray-700 mb-1">
                  <span className="font-semibold">Origin:</span>{' '}
                  {data.origin.name}
                </p>
              )}
              {data.location?.name && (
                <p className="text-gray-700 mb-4">
                  <span className="font-semibold">Last seen at:</span>{' '}
                  {data.location.name}
                </p>
              )}

              <FavoriteButton id={data.id} />

              {/* Note form (nice-to-have w/ validation) */}
              <div className="mt-6">
                <label
                  htmlFor="note"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Personal note
                </label>
                <textarea
                  id="note"
                  value={note}
                  onChange={(e) => {
                    setLocalNote(e.target.value);
                    setTouched(true);
                  }}
                  className="w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={4}
                  placeholder="Add a short note about this character…"
                />
                {touched && !note.trim() && (
                  <p className="text-xs text-red-600 mt-1">
                    Note cannot be empty.
                  </p>
                )}
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={onSaveNote}
                    disabled={!note.trim()}
                    className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
                  >
                    Save Note
                  </button>
                  <button
                    onClick={() => router.push('/')}
                    className="px-4 py-2 border rounded"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
