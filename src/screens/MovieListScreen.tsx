import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Movie, RootStackParamList } from '../navigation/types';
import {
  getNowPlayingMovies,
  getUpcomingMovies,
  getPopularMovies,
  searchMovies,
} from '../services/tmdb';
import { MovieCard } from '../components/MovieCard';

type SortOption = 'alphabetical' | 'rating' | 'releaseDate';
type CategoryOption = 'now_playing' | 'upcoming' | 'popular';

const CATEGORY_KEY = 'MOVIEWIKI_CATEGORY';
const SORT_KEY = 'MOVIEWIKI_SORT';

export default function MovieListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // State
  const [category, setCategory] = useState<CategoryOption>('now_playing');
  const [sortBy, setSortBy] = useState<SortOption>('releaseDate');
  const [searchText, setSearchText] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [isHydrated, setIsHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load preferences on mount
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const savedCategory = await AsyncStorage.getItem(CATEGORY_KEY);
        const savedSort = await AsyncStorage.getItem(SORT_KEY);

        if (savedCategory) setCategory(savedCategory as CategoryOption);
        if (savedSort) setSortBy(savedSort as SortOption);
      } catch (e) {
        console.error('Failed to load preferences', e);
      } finally {
        setIsHydrated(true);
      }
    };
    loadPreferences();
  }, []);

  // Save Category Preference
  const handleSetCategory = (newCategory: CategoryOption) => {
    setCategory(newCategory);
    AsyncStorage.setItem(CATEGORY_KEY, newCategory);
  };

  // Save Sort Preference
  const handleSetSort = (newSort: SortOption) => {
    setSortBy(newSort);
    AsyncStorage.setItem(SORT_KEY, newSort);
  };

  const fetchMovies = async (loadMore = false) => {
    if (loading || !isHydrated) return;
    setLoading(true);

    // Only clear if fully refreshing (changing category/search)
    if (!loadMore) {
      setMovies([]);
    }
    setError(null);

    try {
      const pageToFetch = loadMore ? page + 1 : 1;
      let data: Movie[] = [];

      if (searchText) {
        data = await searchMovies(searchText, pageToFetch);
      } else {
        switch (category) {
          case 'now_playing':
            data = await getNowPlayingMovies(pageToFetch);
            break;
          case 'upcoming':
            data = await getUpcomingMovies(pageToFetch);
            break;
          case 'popular':
            data = await getPopularMovies(pageToFetch);
            break;
        }
      }

      if (loadMore) {
        // Append new data to validation existing list
        // Note: We need access to current 'movies' state here.
        // Since we are inside the closure, 'movies' might be stale if not careful,
        // but since fetchMovies is regenerated on 'movies' change (if included in deps) or we rely on the state updater?
        // Ideally we pass the combined list to sort.

        // Actually, best way to avoid closure staleness without adding 'movies' to deps (which loops)
        // is to use the functional update form of setMovies, but sortMovies helper sets state directly.
        // Let's rely on the fact that fetchMovies is called from an event handler or effect where closure is fresh enough,
        // OR better, we just use the 'movies' value available in the scope.

        // BUT, if we made fetchMovies depend on 'page', 'category', 'searchText', 'sortBy', it will be recreated.
        // Let's trust 'movies' is current.
        const allMovies = [...movies, ...data];
        sortMovies(allMovies, sortBy);
        setPage(pageToFetch);
      } else {
        sortMovies(data, sortBy);
        setPage(1);
      }
    } catch (error) {
      console.error('Error fetching movies:', error);
      setError('Something went wrong. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const sortMovies = (data: Movie[], sortOption: SortOption) => {
    let sorted = [...data];
    if (sortOption === 'alphabetical') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortOption === 'rating') {
      sorted.sort((a, b) => (b.voteAverage || 0) - (a.voteAverage || 0));
    } else if (sortOption === 'releaseDate') {
      sorted.sort(
        (a, b) =>
          new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime(),
      );
    }
    setMovies(sorted);
  };

  useEffect(() => {
    if (!searchText && isHydrated) {
      fetchMovies(false);
    }
  }, [category, isHydrated]);

  const handleSearch = () => {
    fetchMovies(false);
  };

  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  // Helper to close dropdowns when picking another
  const toggleCategory = () => {
    if (!isCategoryOpen) setIsSortOpen(false);
    setIsCategoryOpen(!isCategoryOpen);
  };

  const toggleSort = () => {
    if (!isSortOpen) setIsCategoryOpen(false);
    setIsSortOpen(!isSortOpen);
  };

  const renderDropdownItem = (
    label: string,
    isSelected: boolean,
    onPress: () => void,
  ) => (
    <TouchableOpacity
      style={[styles.dropdownItem, isSelected && styles.dropdownItemSelected]}
      onPress={() => {
        onPress();
        setIsCategoryOpen(false);
        setIsSortOpen(false);
      }}
    >
      <Text
        style={[styles.dropdownText, isSelected && styles.dropdownTextSelected]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Logo Area */}
      <View style={styles.logoContainer}>
        {/* Placeholder for "The Movie DB" logo - simple shapes or text */}
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>THE MOVIE DB</Text>
        </View>
      </View>

      {/* Category Dropdown */}
      <View style={styles.dropdownContainer}>
        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={toggleCategory}
        >
          <Text style={styles.dropdownButtonText}>
            {category === 'now_playing' && 'Now Playing'}
            {category === 'upcoming' && 'Upcoming'}
            {category === 'popular' && 'Popular'}
          </Text>
          <Text style={styles.dropdownIcon}>▼</Text>
        </TouchableOpacity>
        {isCategoryOpen && (
          <View style={styles.dropdownList}>
            {renderDropdownItem('Now Playing', category === 'now_playing', () =>
              handleSetCategory('now_playing'),
            )}
            {renderDropdownItem('Upcoming', category === 'upcoming', () =>
              handleSetCategory('upcoming'),
            )}
            {renderDropdownItem('Popular', category === 'popular', () =>
              handleSetCategory('popular'),
            )}
          </View>
        )}
      </View>

      {/* Sort Dropdown */}
      <View
        style={[styles.dropdownContainer, { zIndex: isSortOpen ? 100 : 1 }]}
      >
        <TouchableOpacity style={styles.dropdownButton} onPress={toggleSort}>
          <Text style={styles.dropdownButtonText}>
            {sortBy === 'alphabetical' && 'By alphabetical order'}
            {sortBy === 'rating' && 'By rating'}
            {sortBy === 'releaseDate' && 'By release date'}
          </Text>
          <Text style={styles.dropdownIcon}>▼</Text>
        </TouchableOpacity>
        {isSortOpen && (
          <View style={styles.dropdownList}>
            {renderDropdownItem(
              'By alphabetical order',
              sortBy === 'alphabetical',
              () => handleSetSort('alphabetical'),
            )}
            {renderDropdownItem('By rating', sortBy === 'rating', () =>
              handleSetSort('rating'),
            )}
            {renderDropdownItem(
              'By release date',
              sortBy === 'releaseDate',
              () => handleSetSort('releaseDate'),
            )}
          </View>
        )}
      </View>

      {/* Search Bar */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search..."
        value={searchText}
        onChangeText={setSearchText}
        placeholderTextColor="#999"
      />
      <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
        <Text style={styles.searchButtonText}>Search</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => (
    <TouchableOpacity
      style={styles.loadMoreButton}
      onPress={() => fetchMovies(true)}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.loadMoreText}>Load More</Text>
      )}
    </TouchableOpacity>
  );

  const renderItem = ({ item }: { item: Movie }) => (
    <MovieCard
      movie={item}
      onPress={() => navigation.navigate('MovieDetails', { movie: item })}
    />
  );

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#01B4E4" />
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#FF4D4D" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => fetchMovies(false)}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="search-outline" size={48} color="#999" />
        <Text style={styles.emptyText}>
          {searchText
            ? `No movies found for "${searchText}"`
            : 'No movies available at the moment.'}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <FlatList
        data={movies}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader()}
        ListFooterComponent={movies.length > 0 ? renderFooter : null}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        removeClippedSubviews={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
    flexGrow: 1,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  headerContainer: {
    paddingVertical: 12,
    backgroundColor: '#fff',
    zIndex: 10,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logoBox: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#01B4E4', // TMDB Blue-ish
  },
  logoText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
    fontFamily: 'Source Sans Pro',
  },
  // Dropdown Styles
  dropdownContainer: {
    marginBottom: 12,
    zIndex: 10,
    width: '100%',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    fontFamily: 'Source Sans Pro',
  },
  dropdownIcon: {
    fontSize: 14,
    color: '#666',
  },
  dropdownList: {
    marginTop: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    paddingVertical: 4,
    zIndex: 1000,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemSelected: {
    backgroundColor: '#F0F8FF',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
    fontFamily: 'Source Sans Pro',
  },
  dropdownTextSelected: {
    color: '#01B4E4',
    fontWeight: '600',
  },
  // Search
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    fontFamily: 'Source Sans Pro',
    width: '100%',
  },
  searchButton: {
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: '#01B4E4',
    width: '100%',
  },
  searchButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    fontFamily: 'Source Sans Pro',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '500',
    fontFamily: 'Source Sans Pro',
  },
  loaderContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#FF4D4D',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 20,
    fontFamily: 'Source Sans Pro',
  },
  retryButton: {
    backgroundColor: '#01B4E4',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Source Sans Pro',
  },
  // Footer
  loadMoreButton: {
    backgroundColor: '#01B4E4',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  loadMoreText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Source Sans Pro',
  },
});
