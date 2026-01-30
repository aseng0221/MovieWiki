import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';

type MovieDetailsScreenRouteProp = RouteProp<
  RootStackParamList,
  'MovieDetails'
>;

export default function MovieDetailsScreen() {
  const route = useRoute<MovieDetailsScreenRouteProp>();
  const { movie } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{movie?.title || 'Movie Details'}</Text>
      <Text style={styles.details}>Details content goes here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  details: {
    fontSize: 16,
  },
});
