import AsyncStorage from '@react-native-async-storage/async-storage';
import { Movie } from '../navigation/types';

const WATCHLIST_KEY = '@movie_wiki_watchlist';

export const addToWatchlist = async (movie: Movie) => {
  try {
    const currentList = await getWatchlist();
    const isAlreadyInList = currentList.some(item => item.id === movie.id);

    if (!isAlreadyInList) {
      const newList = [...currentList, movie];
      await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(newList));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    return false;
  }
};

export const removeFromWatchlist = async (movieId: string) => {
  try {
    const currentList = await getWatchlist();
    const newList = currentList.filter(item => item.id !== movieId);
    await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(newList));
    return true;
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    return false;
  }
};

export const getWatchlist = async (): Promise<Movie[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(WATCHLIST_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (error) {
    console.error('Error getting watchlist:', error);
    return [];
  }
};

export const isOnWatchlist = async (movieId: string): Promise<boolean> => {
  try {
    const currentList = await getWatchlist();
    return currentList.some(item => item.id === movieId);
  } catch (error) {
    console.error('Error checking watchlist status:', error);
    return false;
  }
};
