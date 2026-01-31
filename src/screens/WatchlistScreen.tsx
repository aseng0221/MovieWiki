import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Movie } from '../navigation/types';
import { getWatchlist, removeFromWatchlist } from '../services/watchlist';
import { MovieCard } from '../components/MovieCard';
import { Dropdown } from 'react-native-element-dropdown';
import { getUser, UserProfile } from '../services/user';
import { SafeAreaView } from 'react-native-safe-area-context';

type WatchlistNavigationProp = NativeStackNavigationProp<RootStackParamList>;

type SortOption = 'Rating' | 'Alphabetical' | 'Release Date';
type SortOrder = 'asc' | 'desc';

const sortData = [
  { label: 'Alphabetical', value: 'Alphabetical' },
  { label: 'Rating', value: 'Rating' },
  { label: 'Release Date', value: 'Release Date' },
];

export default function WatchlistScreen() {
  const navigation = useNavigation<WatchlistNavigationProp>();
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Sort & Filter State
  const [sortBy, setSortBy] = useState<SortOption>('Alphabetical');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [isFocus, setIsFocus] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, userData] = await Promise.all([getWatchlist(), getUser()]);
      setWatchlist(processList(list, sortBy, sortOrder));
      setUser(userData);
    } catch (err) {
      console.error('Error loading watchlist:', err);
      setError('Could not load your watchlist.');
    } finally {
      setLoading(false);
    }
  }, [sortBy, sortOrder]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  // Effect to re-sort when options change (without re-fetching if possible, but loadData handles it simple)
  useEffect(() => {
    setWatchlist(prev => processList([...prev], sortBy, sortOrder));
  }, [sortBy, sortOrder]);

  const processList = (list: Movie[], sort: SortOption, order: SortOrder) => {
    return list.sort((a, b) => {
      let comparison = 0;
      switch (sort) {
        case 'Alphabetical':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'Rating':
          const ratingA = a.voteAverage || 0;
          const ratingB = b.voteAverage || 0;
          comparison = ratingA - ratingB;
          break;
        case 'Release Date':
          const dateA = new Date(a.releaseDate || '0').getTime();
          const dateB = new Date(b.releaseDate || '0').getTime();
          comparison = dateA - dateB;
          break;
      }
      return order === 'asc' ? comparison : -comparison;
    });
  };

  const handleRemove = async (id: string) => {
    const success = await removeFromWatchlist(id);
    if (success) {
      setWatchlist(prev => prev.filter(item => item.id !== id));
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
  };

  const renderItem = ({ item }: { item: Movie }) => (
    <MovieCard
      movie={item}
      onPress={() => navigation.navigate('MovieDetails', { movie: item })}
      onRemove={() => handleRemove(item.id)}
    />
  );

  const formatJoinedDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const month = date.toLocaleString('en-US', { month: 'long' });
    const year = date.getFullYear();
    return `Member since ${month} ${year}`;
  };

  const getUserInitial = () => {
    return user?.name ? user.name.charAt(0).toUpperCase() : '?';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {/* Header Logo */}
      <View style={styles.headerContainer}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>THE MOVIE DB</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.profileContent}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getUserInitial()}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.name || 'User'}</Text>
              <Text style={styles.userMember}>
                {formatJoinedDate(user?.joinedDate)}
              </Text>
            </View>
          </View>
        </View>

        {/* Watchlist Section */}
        <View style={styles.watchlistContainer}>
          <Text style={styles.sectionTitle}>My Watchlist</Text>

          <View style={styles.controlsRow}>
            <View style={styles.filterContainer}>
              <Text style={styles.filterLabel}>Filter by: </Text>
              <Dropdown
                style={[styles.dropdown, isFocus && { borderColor: '#01B4E4' }]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                iconStyle={styles.iconStyle}
                data={sortData}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder={!isFocus ? 'Sort by' : '...'}
                value={sortBy}
                onFocus={() => setIsFocus(true)}
                onBlur={() => setIsFocus(false)}
                onChange={item => {
                  setSortBy(item.value as SortOption);
                  setIsFocus(false);
                }}
                renderLeftIcon={() => null}
              />
            </View>

            <TouchableOpacity
              style={styles.sortContainer}
              onPress={toggleSortOrder}
            >
              <Text style={styles.sortLabel}>Order: </Text>
              <Ionicons
                name={sortOrder === 'asc' ? 'arrow-up' : 'arrow-down'}
                size={16}
                color="#000"
              />
            </TouchableOpacity>
          </View>

          <FlatList
            data={watchlist}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => {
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
                    <Ionicons
                      name="alert-circle-outline"
                      size={48}
                      color="#FF4D4D"
                    />
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity
                      style={styles.retryButton}
                      onPress={loadData}
                    >
                      <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                );
              }
              return (
                <View style={styles.emptyContainer}>
                  <Ionicons name="bookmark-outline" size={48} color="#999" />
                  <Text style={styles.emptyText}>
                    No movies in your watchlist yet.
                  </Text>
                </View>
              );
            }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerContainer: {
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  logoBox: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#01B4E4', // TMDB Blue
  },
  logoText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
    fontFamily: 'Source Sans Pro',
  },
  content: {
    flex: 1,
  },
  // Profile Section
  profileSection: {
    backgroundColor: '#032541', // Dark Blue
    padding: 20,
    paddingTop: 10, // Adjust for back button
  },
  backButton: {
    marginBottom: 16,
    marginLeft: -8,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#9c27b0', // Purple
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 28,
    fontFamily: 'Source Sans Pro',
    fontWeight: '400',
  },
  userInfo: {
    justifyContent: 'center',
  },
  userName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'Source Sans Pro',
    marginBottom: 4,
  },
  userMember: {
    color: '#aaa', // Light gray
    fontSize: 14,
    fontFamily: 'Source Sans Pro',
  },

  // Watchlist Container
  watchlistContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Source Sans Pro',
    color: '#000',
    marginBottom: 16,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    zIndex: 10,
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  filterLabel: {
    fontSize: 14,
    color: '#888',
    fontFamily: 'Source Sans Pro',
    marginRight: 5,
  },
  dropdown: {
    height: 30,
    borderColor: 'transparent',
    borderBottomWidth: 0,
    paddingHorizontal: 0,
    width: 130,
  },
  placeholderStyle: {
    fontSize: 14,
    color: '#01B4E4',
    fontFamily: 'Source Sans Pro',
  },
  selectedTextStyle: {
    fontSize: 14,
    color: '#01B4E4',
    fontFamily: 'Source Sans Pro',
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortLabel: {
    fontSize: 14,
    color: '#888',
    fontFamily: 'Source Sans Pro',
    marginRight: 4,
  },

  // List Items
  listContent: {
    paddingBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
    fontFamily: 'Source Sans Pro',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#FF4D4D',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 20,
    fontFamily: 'Source Sans Pro',
  },
  retryButton: {
    backgroundColor: '#01B4E4',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Source Sans Pro',
  },
});
