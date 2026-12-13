export type WatchlistGame = {
  id: string;
  name: string;
  yearPublished: string;
  thumbnail: string;
  minPlayers: string;
  maxPlayers: string;
  playingTime: string;
  firstIndexedAt?: string | null;
  updatedAt?: string | null;
};
