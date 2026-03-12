import React, { useCallback } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { router } from 'expo-router';
import { View } from 'react-native';
import { getModel } from '@/utils/ml_model/modelLoader';

SplashScreen.preventAutoHideAsync();

export default function Index() {
  const onLayoutRootView = useCallback(async () => {
    try {
      console.log('[Startup] Initializing ML Model...');
      
      // 1. Start loading the model immediately
      // This caches it in your modelLoader.ts singleton (_model)
      await getModel(); 
      // Show native splash for 1s, then go to animated splash
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('[Startup] App ready, navigating...');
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
