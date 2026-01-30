import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = 'user_profile';

export interface UserProfile {
  name: string;
  joinedDate: string; // ISO string
}

export const getUser = async (): Promise<UserProfile | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(USER_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error('Failed to fetch user', e);
    return null;
  }
};

export const saveUser = async (name: string): Promise<void> => {
  try {
    const user: UserProfile = {
      name,
      joinedDate: new Date().toISOString(),
    };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save user', e);
  }
};

export const clearUser = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(USER_KEY);
  } catch (e) {
    console.error('Failed to clear user', e);
  }
};
