import { api } from "@/lib/api";
import { CharactersResponse, Character } from "@/types/product";

export const getCharacters = async (
  page = 1,
  name = "",
  status: "alive" | "dead" | "unknown" | "" = "",
  signal?: AbortSignal
): Promise<CharactersResponse> => {
  const query = new URLSearchParams({ page: String(page) });
  if (name) query.set("name", name);
  if (status) query.set("status", status);

  const { data } = await api.get<CharactersResponse>(`/character?${query.toString()}`, {
    signal,
  });
  return data;
};

export const getCharacterById = async (id: string, signal?: AbortSignal): Promise<Character> => {
  const { data } = await api.get<Character>(`/character/${id}`, { signal });
  return data;
};
