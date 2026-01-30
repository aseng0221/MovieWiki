import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { saveUser } from '../services/user';

type LandingNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function LandingScreen() {
  const navigation = useNavigation<LandingNavigationProp>();
  const [name, setName] = useState('');

  const handleContinue = async () => {
    if (name.trim().length > 0) {
      await saveUser(name.trim());
      // Reset navigation stack to HomeTabs so user can't go back to Landing
      navigation.reset({
        index: 0,
        routes: [{ name: 'HomeTabs' }],
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to</Text>
          <Text style={styles.appName}>MovieWiki</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Please enter your name</Text>
          <TextInput
            style={styles.input}
            placeholder="John Doe"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
            autoCorrect={false}
            maxLength={30}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.button,
            name.trim().length === 0 && styles.buttonDisabled,
          ]}
          onPress={handleContinue}
          disabled={name.trim().length === 0}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 60,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    color: '#333',
    fontFamily: 'Source Sans Pro',
    marginBottom: 8,
  },
  appName: {
    fontSize: 42,
    fontWeight: '900',
    color: '#01B4E4',
    fontFamily: 'Source Sans Pro',
    letterSpacing: 1,
  },
  form: {
    marginBottom: 40,
  },
  label: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
    fontFamily: 'Source Sans Pro',
  },
  input: {
    borderBottomWidth: 2,
    borderBottomColor: '#01B4E4',
    fontSize: 24,
    paddingVertical: 12,
    color: '#000',
    fontFamily: 'Source Sans Pro',
  },
  button: {
    backgroundColor: '#01B4E4',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#01B4E4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Source Sans Pro',
  },
});
