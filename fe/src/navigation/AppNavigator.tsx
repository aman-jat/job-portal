import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';

import AppStack from './app-stack/AppStack';
import AuthStack from './auth-stack/AuthStack';
import { useAuth } from '../context/AuthContext';

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Text>Loading...</Text>; // Or a loading screen
  }

  return (
    <NavigationContainer>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
  return;
}
