'use client';
import Navbar from '@/components/NavBar';
import CharacterCard from '@/components/CharacterCard';
import { getCharacters } from '@/services/productService';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { getFavorites } from '@/lib/favorites';
import type { Character, CharactersResponse } from '@/types/product';

export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const initialSearch = searchParams.get('q') || '';
  const initialStatus = (searchParams.get('status') || '') as
    | ''
    | 'alive'
    | 'dead'
    | 'unknown';
  const initialSort = (searchParams.get('sort') || 'name-asc') as
    | 'name-asc'
    | 'name-desc';
  const initialFavOnly = searchParams.get('fav') === '1';

  const [page, setPage] = useState(initialPage);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [status, setStatus] = useState<'' | 'alive' | 'dead' | 'unknown'>(
    initialStatus
  );
  const [sort, setSort] = useState<'name-asc' | 'name-desc'>(initialSort);
  const [favOnly, setFavOnly] = useState<boolean>(initialFavOnly);

  const [debounced, setDebounced] = useState(searchTerm);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(searchTerm), 500);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debounced) params.set('q', debounced);
    if (status) params.set('status', status);
    if (sort && sort !== 'name-asc') params.set('sort', sort);
    if (favOnly) params.set('fav', '1');
    if (page > 1) params.set('page', String(page));
    router.replace(`?${params.toString()}`);
  }, [debounced, status, sort, favOnly, page, router]);

  useEffect(() => {
    const p = Number(searchParams.get('page')) || 1;
    const q = searchParams.get('q') || '';
    const st = (searchParams.get('status') || '') as
      | ''
      | 'alive'
      | 'dead'
      | 'unknown';
    const so = (searchParams.get('sort') || 'name-asc') as
      | 'name-asc'
      | 'name-desc';
    const fo = searchParams.get('fav') === '1';
    setPage(p);
    setSearchTerm(q);
    setStatus(st);
    setSort(so);
    setFavOnly(fo);
  }, [searchParams]);

  const queryOptions: UseQueryOptions<
    CharactersResponse,
    Error,
    CharactersResponse,
    ['characters', number, string, '' | 'alive' | 'dead' | 'unknown']
  > = {
    queryKey: ['characters', page, debounced, status],
    queryFn: ({ signal }) => getCharacters(page, debounced, status, signal),
    // keepPreviousData: true,
    staleTime: 30_000,
  };

  const { data, isLoading, isError, error, refetch, isFetching } =
    useQuery(queryOptions);

  const totalPages = data?.info?.pages ?? null;
  const characters = data?.results ?? [];

  const favSet = useMemo(() => getFavorites(), [favOnly, data]);
  const filtered: Character[] = useMemo(() => {
    const base = favOnly
      ? characters.filter((c) => favSet.has(c.id))
      : characters;
    return [...base].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sort === 'name-asc' ? cmp : -cmp;
    });
  }, [characters, favOnly, favSet, sort]);

  const Skeleton = () => (
    <div className="border rounded-lg p-4 shadow">
      <div className="w-full h-48 bg-gray-200 animate-pulse rounded" />
      <div className="mt-3 h-5 bg-gray-200 animate-pulse rounded w-2/3" />
      <div className="mt-2 h-4 bg-gray-200 animate-pulse rounded w-1/2" />
    </div>
  );

  useEffect(() => {
    const KEY = 'rm-scrollY';
    const onBeforeUnload = () =>
      sessionStorage.setItem(KEY, String(window.scrollY));
    window.addEventListener('beforeunload', onBeforeUnload);
    const saved = sessionStorage.getItem(KEY);
    if (saved) window.scrollTo(0, Number(saved));
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <Navbar />

      <section className="flex flex-col items-center justify-center px-4 pt-32 pb-20 text-center bg-gradient-to-b from-indigo-100 to-white">
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
          Discover, Explore, and Manage with{' '}
          <span className="text-indigo-600">Resource Explorer</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mb-8">
          Your all-in-one platform to browse, organize, and make the most of the
          information you care about — all in one place.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/signup">
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg">
              Get Started
            </button>
          </Link>
          <Link href="/login">
            <button className="bg-white border border-indigo-600 text-indigo-600 hover:bg-indigo-100 font-semibold px-6 py-3 rounded-lg">
              I already have an account
            </button>
          </Link>
        </div>
      </section>

      <section id="features" className="py-20 px-4 bg-gray-50 text-center">
        <h2 className="text-3xl font-bold mb-6">
          Why Choose Resource Explorer?
        </h2>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4 items-center mb-8 text-left">
          <input
            type="text"
            placeholder="Search characters..."
            value={searchTerm}
            onChange={(e) => {
              setPage(1);
              setSearchTerm(e.target.value);
            }}
            className="w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value as any);
            }}
            className="px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All statuses</option>
            <option value="alive">Alive</option>
            <option value="dead">Dead</option>
            <option value="unknown">Unknown</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as any)}
            className="px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="name-asc">Sort: Name A→Z</option>
            <option value="name-desc">Sort: Name Z→A</option>
          </select>

          <label className="inline-flex items-center gap-2 justify-self-start">
            <input
              type="checkbox"
              checked={favOnly}
              onChange={(e) => {
                setPage(1);
                setFavOnly(e.target.checked);
              }}
              className="w-4 h-4"
            />
            <span className="text-sm text-gray-700">Favorites only</span>
          </label>
        </div>

        {(isLoading || isFetching) && (
          <p className="text-gray-600 mb-6">Loading characters…</p>
        )}
        {isError && (
          <div className="mb-6">
            <p className="text-red-600">
              {(error as any)?.response?.data?.error ||
                'Failed to fetch resources'}
            </p>
            <button
              onClick={() => refetch()}
              className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {isLoading &&
            Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} />)}
          {!isLoading &&
            filtered.map((c) => <CharacterCard key={c.id} c={c} />)}
        </div>

        {!isLoading && !isError && filtered.length === 0 && (
          <p className="text-gray-500 mt-8">
            No characters found. Try adjusting your search or filters.
          </p>
        )}

        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            disabled={page === 1 || isLoading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
          >
            Prev
          </button>

          <span className="text-sm text-gray-700">
            Page <span className="font-semibold">{page}</span>
            {totalPages ? (
              <>
                {' '}
                of <span className="font-semibold">{totalPages}</span>
              </>
            ) : null}
          </span>

          <button
            disabled={(totalPages ? page >= totalPages : false) || isLoading}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </section>

      <section className="py-20 px-4 bg-white">
        <h2 className="text-3xl font-bold text-center mb-12">
          What Our Users Say
        </h2>
        <div className="flex flex-col md:flex-row gap-8 max-w-5xl mx-auto">
          <blockquote className="bg-indigo-50 p-6 rounded-xl shadow-sm">
            <p className="italic text-gray-700">
              “Resource Explorer helps me find and organize data faster than I
              ever thought possible. It’s intuitive, fast, and reliable.”
            </p>
            <footer className="mt-4 text-right text-sm font-semibold text-indigo-600">
              — Sarah, Data Analyst
            </footer>
          </blockquote>
          <blockquote className="bg-indigo-50 p-6 rounded-xl shadow-sm">
            <p className="italic text-gray-700">
              “I can easily browse and manage resources from different APIs in
              one place. A must-have for researchers and enthusiasts.”
            </p>
            <footer className="mt-4 text-right text-sm font-semibold text-indigo-600">
              — Ahmad, Research Enthusiast
            </footer>
          </blockquote>
        </div>
      </section>

      <footer className="py-8 bg-gray-100 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Resource Explorer. All rights reserved.
      </footer>
    </main>
  );
}
