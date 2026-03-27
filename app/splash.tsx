import React, { useEffect } from "react";
import { View, Text, StyleSheet, StatusBar } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Activity, Shield } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withRepeat,
  withDelay,
  Easing,
} from "react-native-reanimated"; // import your Shield and Activity icons as React components
import { router } from "expo-router";
import { useAppSelector } from "@/store/hooks"

const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedText = Animated.createAnimatedComponent(Text);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function CardioGuardScreen() {
  //Global State
  const isLoggedIn = useAppSelector((state) => state.auth.isLoggedIn)
  const role = useAppSelector((state) => state.user.userRole)

  // Shield container: scale + opacity (entry)
  const shieldScale = useSharedValue(0.5);
  const shieldOpacity = useSharedValue(0);

  // Inner Activity icon: pulsing scale + opacity (infinite)
  const pulse = useSharedValue(0); // 0 → 1 → 0

  // Title + subtitle: translateY + opacity (entry with delay)
  const titleTranslateY = useSharedValue(20);
  const titleOpacity = useSharedValue(0);
  const subtitleTranslateY = useSharedValue(20);
  const subtitleOpacity = useSharedValue(0);

  // ECG path: pathLength-like “draw” animation (0 → 1, infinite)
  const pathProgress = useSharedValue(0);

  useEffect(() => {
    // Shield entry (scale 0.5 → 1, opacity 0 → 1)
    shieldScale.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
    shieldOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });

    // Pulsing inner icon
    pulse.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    // Title
    titleTranslateY.value = withDelay(
      300,
      withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) })
    );
    titleOpacity.value = withDelay(
      300,
      withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) })
    );

    // Subtitle
    subtitleTranslateY.value = withDelay(
      500,
      withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) })
    );
    subtitleOpacity.value = withDelay(
      500,
      withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) })
    );

    // ECG path draw (0 → 1, loop)
    pathProgress.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  // app/splash.tsx
// import AsyncStorage from '@react-native-async-storage/async-storage';

// useEffect(() => {
//   const checkOnboarding = async () => {
//     const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
    
//     setTimeout(() => {
//       if (hasSeenOnboarding) {
//         router.replace('/signin');
//       } else {
//         router.replace('/onboarding');  // ✅ Show onboarding first time
//       }
//     }, 3500);
//   };

//   checkOnboarding();
// }, []);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      if(!isLoggedIn){
          router.replace('/(logging)/signin' as any);
          return;
      }
      if (!role) {
      console.error('User is logged in but no role selected');
      router.replace('/(logging)/signin'); // or route to role selection screen
      return;
    }
    switch (role) {
      case 'patient':
        router.replace('/(tabs)/monitoringscreen');
        break;
      case 'relative':
        router.replace('/(relative)/relativemonitorscreen');
        break;
      case 'doctor':
        router.replace('/(doctor)/doctorpatientsscreen');
        break;
      default:
        console.error(`Unknown role: ${role}`);
        router.replace('/(logging)/signin');
    }
    }, 2500);
    return () => clearTimeout(timer);
  }, [isLoggedIn, role]);

  const shieldStyle = useAnimatedStyle(() => ({
    opacity: shieldOpacity.value,
    transform: [{ scale: shieldScale.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => {
    // map 0→1→0 to scale 1→1.2→1 and opacity 1→0.5→1
    const t = pulse.value;
    const scale = 1 + 0.2 * (t <= 0.5 ? t / 0.5 : (1 - t) / 0.5);
    const opacity = 1 - 0.5 * (t <= 0.5 ? t / 0.5 : (1 - t) / 0.5);
    return {
      opacity,
      transform: [{ scale }],
    };
  });

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateY: subtitleTranslateY.value }],
  }));

  const pathAnimatedProps = useAnimatedProps(() => {
  const length = 400; // tweak for your path
  return {
    strokeDashoffset: length * (1 - pathProgress.value),
  };
});


  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      {/* Shield + inner Activity icon */}
      <AnimatedView style={[styles.shieldWrapper, shieldStyle]}>
        <View style={styles.relative}>
          <Shield size={96} color="white" />
          <AnimatedView style={[styles.activityWrapper, pulseStyle]}>
            <Activity size={48} color="#00D4AA" />
          </AnimatedView>
        </View>
      </AnimatedView>

      {/* Title */}
      <AnimatedText style={[styles.title, titleStyle]}>
        CardioRaksha
      </AnimatedText>

      {/* Subtitle */}
      <AnimatedText style={[styles.subtitle, subtitleStyle]}>
        Real-time Heart Protection
      </AnimatedText>

      {/* ECG line */}
      <AnimatedView style={styles.ecgWrapper}>
        <Svg width={200} height={60} viewBox="0 0 200 60" style={{ opacity: 0.7 }}>
          <AnimatedPath
            d="M0,30 L40,30 L50,10 L60,50 L70,20 L80,30 L200,30"
            stroke="white"
            strokeWidth={2}
            fill="none"
            strokeDasharray="400 400"     // or `${length} ${length}`
            animatedProps={pathAnimatedProps}
          />
        </Svg>
      </AnimatedView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007AFF", // you can create a gradient with LinearGradient
  },
  shieldWrapper: {
    marginBottom: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  relative: {
    position: "relative",
  },
  activityWrapper: {
  position: 'absolute',
  top: 0,      // ✅ top: 0 instead of "50%"
  left: 0,     // ✅ left: 0 instead of "50%"
  right: 0,
  bottom: 0,
  alignItems: 'center',    // ✅ center horizontally
  justifyContent: 'center', // ✅ center vertically
  // Remove marginLeft/marginTop - no longer needed
},
  title: {
    fontSize: 32,
    marginBottom: 8,
    color: "white",
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 18,
    color: "rgba(255,255,255,0.8)",
  },
  ecgWrapper: {
    marginTop: 48,
  },
});
