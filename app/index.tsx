import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import LoadingScreen from '@/components/LoadingScreen';

export default function Index() {
  const { user, isLoading, isServerReady } = useAuth();

  if (isLoading) {
    return (
      <LoadingScreen 
        message={isServerReady ? "Loading app..." : "Starting up server..."}
        showLogo={true}
      />
    );
  }

  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/auth/login" />;
}