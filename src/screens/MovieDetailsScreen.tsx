import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Movie } from '../navigation/types';
import {
  getMovieDetails,
  getMovieCredits,
  getRecommendations,
} from '../services/tmdb';
import {
  addToWatchlist,
  removeFromWatchlist,
  isOnWatchlist,
} from '../services/watchlist';

type MovieDetailsScreenRouteProp = RouteProp<
  RootStackParamList,
  'MovieDetails'
>;

type MovieDetailsNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'MovieDetails'
>;

export default function MovieDetailsScreen() {
  const navigation = useNavigation<MovieDetailsNavigationProp>();
  const route = useRoute<MovieDetailsScreenRouteProp>();
  const { movie } = route.params;

  const [details, setDetails] = useState<Movie | null>(null);
  const [cast, setCast] = useState<any[]>([]);
  const [crew, setCrew] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryTrigger, setRetryTrigger] = useState(0);

  useEffect(() => {
    const checkWatchlistStatus = async () => {
      const status = await isOnWatchlist(movie.id);
      setInWatchlist(status);
    };
    checkWatchlistStatus();
  }, [movie.id]);

  const handleToggleWatchlist = async () => {
    if (inWatchlist) {
      await removeFromWatchlist(movie.id);
      setInWatchlist(false);
    } else {
      // Use details if available, otherwise route params movie
      const movieToSave = details || movie;
      await addToWatchlist(movieToSave as Movie);
      setInWatchlist(true);
    }
  };

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const [movieData, creditsData, recommendationsData] = await Promise.all(
          [
            getMovieDetails(movie.id),
            getMovieCredits(movie.id),
            getRecommendations(movie.id),
          ],
        );
        setDetails(movieData);
        setCast(creditsData.cast || []);
        setCrew(creditsData.crew || []);
        setRecommendations(recommendationsData || []);
      } catch (err) {
        console.error('Error fetching details:', err);
        setError('Failed to load movie details.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [movie.id, retryTrigger]);

  const displayMovie = details || movie;

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>THE MOVIE DB</Text>
            </View>
          </View>
        </View>
        <View style={[styles.container, styles.center]}>
          <ActivityIndicator size="large" color="#01B4E4" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>THE MOVIE DB</Text>
            </View>
          </View>
        </View>
        <View style={[styles.container, styles.center, { padding: 40 }]}>
          <Ionicons name="alert-circle-outline" size={60} color="#FF4D4D" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => setRetryTrigger(prev => prev + 1)}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Helpers
  const formatRuntime = (mins?: number) => {
    if (!mins) return '';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  const getDirector = () => {
    const director = crew.find(member => member.job === 'Director');
    return director ? director.name : 'Unknown';
  };

  const getWriters = () => {
    const writers = crew
      .filter(member => ['Screenplay', 'Writer', 'Story'].includes(member.job))
      .map(member => member.name)
      .slice(0, 2); // Limit to 2
    return writers.length > 0 ? writers.join(', ') : 'Unknown';
  };

  const userScore = displayMovie.voteAverage
    ? Math.round(displayMovie.voteAverage * 10)
    : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.headerContainer}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>THE MOVIE DB</Text>
          </View>
        </View>
      </View>

      <ScrollView bounces={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Top (Darker) */}
        <View style={styles.heroTop}>
          {/* Back Strip */}
          <View style={styles.navStrip}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Ionicons name="chevron-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.navTitle} numberOfLines={1}>
              {displayMovie.title}{' '}
              <Text style={styles.navYear}>
                ({displayMovie.releaseDate?.split('-')[0]})
              </Text>
            </Text>
          </View>

          {/* Movie Info Row */}
          <View style={styles.heroContent}>
            <Image
              source={{ uri: displayMovie.posterPath }}
              style={styles.heroPoster}
              resizeMode="cover"
            />
            <View style={styles.heroStats}>
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>
                  {details?.certification || 'NR'}
                </Text>
              </View>

              <Text style={styles.heroStatText}>
                {displayMovie.releaseDate} (SG) •{' '}
                {formatRuntime(details?.runtime)}
              </Text>
              <Text style={styles.heroStatText}>
                {details?.genres?.map(g => g.name).join(', ')}
              </Text>

              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Status: </Text>
                <Text style={styles.statValue}>
                  {details?.status || 'Released'}
                </Text>
              </View>

              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Original Language: </Text>
                <Text style={styles.statValue}>
                  {details?.original_language === 'en'
                    ? 'English'
                    : details?.original_language?.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Hero Bottom (Lighter) */}
        <View style={styles.heroBottom}>
          {/* Action Row: User Score + Crew */}
          <View style={styles.actionRow}>
            <View style={styles.scoreContainer}>
              <View style={styles.scoreCircle}>
                <Text style={styles.scoreText}>{userScore}%</Text>
              </View>
              <Text style={styles.scoreLabel}>User Score</Text>
            </View>

            <View style={styles.crewContainer}>
              <View>
                <View style={styles.crewItem}>
                  <Text style={styles.crewName}>{getDirector()}</Text>
                  <Text style={styles.crewRole}>Director</Text>
                </View>
                <View style={styles.crewItem}>
                  <Text style={styles.crewName}>{getWriters()}</Text>
                  <Text style={styles.crewRole}>Writer</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Tagline */}
          {details?.tagline ? (
            <Text style={styles.tagline}>{details.tagline}</Text>
          ) : null}

          {/* Overview Title */}
          <Text style={styles.heroSectionTitle}>Overview</Text>
          <Text style={styles.heroOverview}>{displayMovie.overview}</Text>

          {/* Watchlist Button */}
          <TouchableOpacity
            style={[
              styles.watchlistButton,
              inWatchlist && styles.watchlistButtonActive,
            ]}
            onPress={handleToggleWatchlist}
          >
            <Ionicons
              name={inWatchlist ? 'checkmark-circle' : 'bookmark'}
              size={18}
              color={inWatchlist ? '#01B4E4' : '#fff'}
              style={{ marginRight: 8 }}
            />
            <Text
              style={[
                styles.watchlistButtonText,
                inWatchlist && styles.watchlistButtonTextActive,
              ]}
            >
              {inWatchlist ? 'Added to Watchlist' : 'Add To Watchlist'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* White Content Section */}
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Top Billed Cast</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.castList}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {cast.slice(0, 10).map((actor, index) => (
              <View
                key={actor.id}
                style={[
                  styles.castCard,
                  {
                    marginRight:
                      index === cast.slice(0, 10).length - 1 ? 0 : 14,
                  },
                ]}
              >
                <Image
                  source={{
                    uri: actor.profile_path
                      ? `https://image.tmdb.org/t/p/w200${actor.profile_path}`
                      : 'https://via.placeholder.com/100x150?text=No+Img',
                  }}
                  style={styles.castImage}
                />
                <Text style={styles.castName} numberOfLines={2}>
                  {actor.name}
                </Text>
                <Text style={styles.charName} numberOfLines={1}>
                  {actor.character}
                </Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Recommendations</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.recommendationList}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {recommendations.length > 0 ? (
              recommendations.map((rec, index) => (
                <TouchableOpacity
                  key={rec.id}
                  style={[
                    styles.recommendationCard,
                    {
                      marginRight:
                        index === recommendations.length - 1 ? 0 : 14,
                    },
                  ]}
                  onPress={() =>
                    navigation.push('MovieDetails', { movie: rec })
                  }
                >
                  <Image
                    source={{ uri: rec.posterPath }}
                    style={styles.recommendationImage}
                  />
                  <View style={styles.recommendationInfo}>
                    <Text style={styles.recommendationTitle} numberOfLines={1}>
                      {rec.title}
                    </Text>
                    <Text style={styles.recommendationRating}>
                      {Math.round((rec.voteAverage || 0) * 10)}%
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.noDataText}>
                No recommendations available.
              </Text>
            )}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerContainer: {
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  logoContainer: {
    alignItems: 'center',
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
  scrollContent: {
    flexGrow: 1,
  },
  // Hero Split
  heroTop: {
    backgroundColor: '#006790', // Darker Blue
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  heroBottom: {
    backgroundColor: '#01B4E4', // TMDB Light Blue
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  navStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  backButton: {
    marginRight: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'Source Sans Pro',
  },
  navTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginRight: 34,
    fontFamily: 'Source Sans Pro',
  },
  navYear: {
    fontWeight: '400',
    color: '#e0e0e0',
    fontFamily: 'Source Sans Pro',
  },
  heroContent: {
    flexDirection: 'row',
    marginTop: 10,
  },
  heroPoster: {
    width: 100,
    height: 150,
    borderRadius: 8,
    backgroundColor: '#0d253f',
  },
  heroStats: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'flex-start',
  },
  ratingBadge: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    paddingHorizontal: 4,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  ratingText: {
    color: '#ccc',
    fontSize: 10,
    fontFamily: 'Source Sans Pro',
  },
  heroStatText: {
    color: '#fff',
    fontSize: 13,
    marginBottom: 4,
    fontFamily: 'Source Sans Pro',
  },
  statRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  statLabel: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
    fontFamily: 'Source Sans Pro',
  },
  statValue: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Source Sans Pro',
  },

  // Action Row (Score & Crew)
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 16,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: '#21d07a', // Green score
    backgroundColor: '#0d253f',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  scoreText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'Source Sans Pro',
  },
  scoreLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    width: 40,
    fontFamily: 'Source Sans Pro',
  },
  crewContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  crewItem: {
    marginBottom: 8,
    alignItems: 'flex-start',
    minWidth: 100,
  },
  crewName: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 2,
    fontFamily: 'Source Sans Pro',
  },
  crewRole: {
    color: '#eee',
    fontSize: 11,
    fontFamily: 'Source Sans Pro',
  },

  // Tagline & Overview (in Hero)
  tagline: {
    color: '#ddd',
    fontSize: 15,
    fontStyle: 'italic',
    marginBottom: 12,
    marginTop: 8,
    fontFamily: 'Source Sans Pro',
  },
  heroSectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
    fontFamily: 'Source Sans Pro',
  },
  heroOverview: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
    fontFamily: 'Source Sans Pro',
  },

  // Watchlist Button
  watchlistButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#fff',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    flexDirection: 'row',
  },
  watchlistButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'Source Sans Pro',
  },
  watchlistButtonActive: {
    backgroundColor: '#fff',
    borderColor: '#01B4E4',
  },
  watchlistButtonTextActive: {
    color: '#01B4E4',
  },

  // Content Section
  contentSection: {
    padding: 20,
    paddingVertical: 20,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    marginTop: 8,
    color: '#000',
    fontFamily: 'Source Sans Pro',
  },
  overview: {
    display: 'none', // Removed from here
  },
  castList: {
    marginTop: 0,
    marginBottom: 10,
    marginHorizontal: -20,
  },
  castCard: {
    marginRight: 14,
    width: 100,
  },
  castImage: {
    width: 100,
    height: 150,
    borderRadius: 8,
    backgroundColor: '#eee',
    marginBottom: 6,
  },
  castName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000',
    fontFamily: 'Source Sans Pro',
  },
  charName: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Source Sans Pro',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 20,
  },

  // Recommendations
  recommendationList: {
    marginTop: 0,
    marginBottom: 20,
    marginHorizontal: -20,
  },
  recommendationCard: {
    marginRight: 14,
    width: 180,
  },
  recommendationImage: {
    width: 180,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#eee',
    marginBottom: 6,
  },
  recommendationInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recommendationTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    marginRight: 4,
    fontFamily: 'Source Sans Pro',
  },
  recommendationRating: {
    fontSize: 13,
    color: '#666',
    fontFamily: 'Source Sans Pro',
  },
  noDataText: {
    color: '#888',
    fontStyle: 'italic',
    fontFamily: 'Source Sans Pro',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
  },
  errorText: {
    fontSize: 18,
    color: '#FF4D4D',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
    fontFamily: 'Source Sans Pro',
  },
  retryButton: {
    backgroundColor: '#01B4E4',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Source Sans Pro',
  },
});
