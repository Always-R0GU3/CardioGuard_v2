import React, { useCallback } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { router } from 'expo-router';
import { View } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function Index() {
  const onLayoutRootView = useCallback(async () => {
    try {
      // Show native splash for 1s, then go to animated splash
      await new Promise(resolve => setTimeout(resolve, 1000));
      await SplashScreen.hideAsync();
      router.replace('/splash');
    } catch (e) {
      await SplashScreen.hideAsync();
    }
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#007AFF' }} onLayout={onLayoutRootView}>
      {/* Empty - native splash covers this */}
    </View>
  );
}
