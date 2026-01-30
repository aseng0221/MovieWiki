import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Movie, RootStackParamList } from '../navigation/types';

// Extended Mock Data
const MOVIES: Movie[] = [
  {
    id: '1',
    title: 'Barbie',
    releaseDate: '19 July 2023',
    overview:
      'Barbie and Ken are having the time of their lives in the colorful and seemingly perfect world of Barbie Land. However, when they get a chance to go to the real world, they soon discover the joys and perils of living among humans.',
    posterPath:
      'https://image.tmdb.org/t/p/w500/iuFNMS8U5cb6xf8gc24847agyvC.jpg',
    voteAverage: 7.5,
  },
  {
    id: '2',
    title: 'The Flash',
    releaseDate: '13 June 2023',
    overview:
      'When his attempt to save his family inadvertently alters the future, Barry Allen becomes trapped in a reality in which General Zod has returned and there are no Super Heroes to turn to.',
    posterPath:
      'https://image.tmdb.org/t/p/w500/rktDFPbfHfUbArZ6OOOKsXcv0Bm.jpg',
    voteAverage: 6.9,
  },
  {
    id: '3',
    title: 'The Little Mermaid',
    releaseDate: '18 May 2023',
    overview:
      "The youngest of King Triton's daughters, and the most defiant, Ariel longs to find out more about the world beyond the sea, and while visiting the surface, falls for the dashing Prince Eric.",
    posterPath:
      'https://image.tmdb.org/t/p/w500/ym1dxyOk4jFcSl4Q2zmRrA5BEEN.jpg',
    voteAverage: 6.5,
  },
  {
    id: '4',
    title: 'Guardians of the Galaxy Vol. 3',
    releaseDate: '3 May 2023',
    overview:
      'Peter Quill, still reeling from the loss of Gamora, must rally his team around him to defend the universe along with protecting one of their own.',
    posterPath:
      'https://image.tmdb.org/t/p/w500/r2J02Z2OpNTctfOSN1Ydgii51I3.jpg',
    voteAverage: 8.1,
  },
  {
    id: '5',
    title: 'Ruby Gillman, Teenage Kraken',
    releaseDate: '28 June 2023',
    overview:
      "Ruby Gillman, a sweet and awkward high school student, discovers she's a direct descendant of the warrior kraken queens. The kraken are sworn to protect the oceans of the world against the vain, power-hungry mermaids.",
    posterPath:
      'https://image.tmdb.org/t/p/w500/kgrLmVc60pMO RiNlV1S6M6vW5.jpg', // Intentional bad URL to test fallback if needed, but keeping simple for now
    voteAverage: 7.6,
  },
];

type SortOption = 'alphabetical' | 'rating' | 'releaseDate';
type CategoryOption = 'now_playing' | 'upcoming' | 'popular';

export default function MovieListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // State
  const [category, setCategory] = useState<CategoryOption>('now_playing');
  const [sortBy, setSortBy] = useState<SortOption>('releaseDate');
  const [searchText, setSearchText] = useState('');
  const [displayedMovies, setDisplayedMovies] = useState<Movie[]>(MOVIES);

  const handleSearch = () => {
    const filtered = MOVIES.filter(movie =>
      movie.title.toLowerCase().includes(searchText.toLowerCase()),
    );
    setDisplayedMovies(filtered);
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
              setCategory('now_playing'),
            )}
            {renderDropdownItem('Upcoming', category === 'upcoming', () =>
              setCategory('upcoming'),
            )}
            {renderDropdownItem('Popular', category === 'popular', () =>
              setCategory('popular'),
            )}
          </View>
        )}
      </View>

      {/* Sort Dropdown */}
      <View
        style={[styles.dropdownContainer, { zIndex: isSortOpen ? 100 : 1 }]}
      >
        <TouchableOpacity style={styles.dropdownButton} onPress={toggleSort}>
          <Text style={styles.dropdownButtonText}>Sort by</Text>
          <Text style={styles.dropdownIcon}>▼</Text>
        </TouchableOpacity>
        {isSortOpen && (
          <View style={styles.dropdownList}>
            {renderDropdownItem('Alphabetical', sortBy === 'alphabetical', () =>
              setSortBy('alphabetical'),
            )}
            {renderDropdownItem('By rating', sortBy === 'rating', () =>
              setSortBy('rating'),
            )}
            {renderDropdownItem(
              'By release date',
              sortBy === 'releaseDate',
              () => setSortBy('releaseDate'),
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
    <TouchableOpacity style={styles.loadMoreButton}>
      <Text style={styles.loadMoreText}>Load More</Text>
    </TouchableOpacity>
  );

  const renderItem = ({ item }: { item: Movie }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('MovieDetails', { movie: item })}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: item.posterPath }}
        style={styles.poster}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <Text style={styles.movieTitle}>{item.title}</Text>
        <Text style={styles.movieDate}>{item.releaseDate}</Text>
        <Text style={styles.movieOverview} numberOfLines={3}>
          {item.overview}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No record found</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={displayedMovies}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader()}
        ListFooterComponent={displayedMovies.length > 0 ? renderFooter : null}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        // Ensure dropdowns can float if we used overflow visible, but simpler zIndex stack in header usually works
        // if headers are not native sticky headers.
        removeClippedSubviews={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
    flexGrow: 1,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '500',
  },
  headerContainer: {
    marginBottom: 16,
    zIndex: 10, // Ensure header is above list content for dropdowns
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
  },
  // Dropdown Styles
  dropdownContainer: {
    marginBottom: 12,
    zIndex: 10,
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
  },
  searchButton: {
    backgroundColor: '#E0E0E0',
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  searchButtonText: {
    fontSize: 16,
    color: '#555',
    fontWeight: '600',
  },
  // Card Styles
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  poster: {
    width: 100,
    height: 150,
    backgroundColor: '#eee',
  },
  cardContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  movieTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  movieDate: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
  },
  movieOverview: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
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
  },
});
