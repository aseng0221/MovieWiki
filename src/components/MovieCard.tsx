import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Movie } from '../navigation/types';

interface MovieCardProps {
  movie: Movie;
  onPress: () => void;
  onRemove?: () => void;
}

export const MovieCard = ({ movie, onPress, onRemove }: MovieCardProps) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <Image
        source={{
          uri: movie.posterPath
            ? movie.posterPath
            : 'https://via.placeholder.com/100x150?text=No+Img',
        }}
        style={styles.poster}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.movieTitle} numberOfLines={2}>
            {movie.title}
          </Text>
          {onRemove && (
            <TouchableOpacity
              style={styles.removeButton}
              onPress={onRemove}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.movieDate}>{movie.releaseDate}</Text>
        <Text style={styles.movieOverview} numberOfLines={3}>
          {movie.overview}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#eee',
    overflow: 'hidden',
  },
  poster: {
    width: 90,
    height: 135,
    backgroundColor: '#eee',
  },
  cardContent: {
    flex: 1,
    padding: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  movieTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Source Sans Pro',
    color: '#000',
    flex: 1,
    marginRight: 8,
    marginBottom: 4,
  },
  removeButton: {
    padding: 4,
  },
  movieDate: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Source Sans Pro',
    marginBottom: 8,
  },
  movieOverview: {
    fontSize: 13,
    color: '#333',
    fontFamily: 'Source Sans Pro',
    lineHeight: 18,
  },
});
