import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onAnimationComplete?: () => void;
}

// Particle component for floating elements
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
  // Logo animations
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoRotation = useRef(new Animated.Value(0)).current;

  // Text animations
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleScale = useRef(new Animated.Value(0.8)).current;
  const titleTranslateY = useRef(new Animated.Value(50)).current;

  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(30)).current;

  // Background animations
  const backgroundOpacity = useRef(new Animated.Value(0)).current;
  const gradientAnimation = useRef(new Animated.Value(0)).current;

  // Glow and pulse effects
  const glowAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(1)).current;
  const shimmerAnimation = useRef(new Animated.Value(0)).current;
  const loadingProgress = useRef(new Animated.Value(0)).current;

  // Particle animations
  const particle1 = useRef(new Animated.Value(0)).current;
  const particle2 = useRef(new Animated.Value(0)).current;
  const particle3 = useRef(new Animated.Value(0)).current;
  const particle4 = useRef(new Animated.Value(0)).current;
  const particle5 = useRef(new Animated.Value(0)).current;

  // Ring animations
  const ring1Scale = useRef(new Animated.Value(0)).current;
  const ring2Scale = useRef(new Animated.Value(0)).current;
  const ring3Scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    startAnimation();
  }, []);

  const startAnimation = () => {
    // Start background gradient animation
    Animated.loop(
      Animated.timing(gradientAnimation, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: false,
      })
    ).start();

    // Background fade in
    Animated.timing(backgroundOpacity, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Start particle animations
    startParticleAnimations();

    // Main animation sequence
    Animated.sequence([
      // Ring expansion animations
      Animated.stagger(200, [
        Animated.spring(ring1Scale, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(ring2Scale, {
          toValue: 1,
          tension: 40,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(ring3Scale, {
          toValue: 1,
          tension: 30,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),

      // Logo entrance with rotation and scale
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(logoRotation, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),

      // Glow effect
      Animated.timing(glowAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),

      // Title animation with scale and slide
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(titleScale, {
          toValue: 1,
          tension: 80,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(titleTranslateY, {
          toValue: 0,
          tension: 80,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),

      // Tagline animation
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(taglineTranslateY, {
          toValue: 0,
          tension: 80,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      // Start continuous animations
      startContinuousAnimations();

      // Complete after showing
      setTimeout(() => {
        onAnimationComplete?.();
      }, 2000);
    });
  };

  const startParticleAnimations = () => {
    const particles = [particle1, particle2, particle3, particle4, particle5];

    particles.forEach((particle, index) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(particle, {
            toValue: 1,
            duration: 3000 + (index * 500),
            useNativeDriver: true,
          }),
          Animated.timing(particle, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  };

  const startContinuousAnimations = () => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1.08,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Shimmer effect
    Animated.loop(
      Animated.timing(shimmerAnimation, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();

    // Loading progress animation
    Animated.loop(
      Animated.timing(loadingProgress, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();
  };

  const logoRotationInterpolate = logoRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const shimmerTranslateX = shimmerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  return (
    <View style={styles.container}>
      {/* Animated Background Gradient */}
      <Animated.View
        style={[
          styles.backgroundGradient,
          { opacity: backgroundOpacity }
        ]}
      >
        <LinearGradient
          colors={['#0F172A', '#1E293B', '#334155', '#1E40AF', '#2563EB']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </Animated.View>

      {/* Floating Particles */}
      <Svg style={StyleSheet.absoluteFillObject} width={width} height={height}>
        <Defs>
          <RadialGradient id="particleGradient" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#60A5FA" stopOpacity="0.8" />
            <Stop offset="100%" stopColor="#3B82F6" stopOpacity="0.2" />
          </RadialGradient>
        </Defs>

        <AnimatedCircle
          cx={width * 0.2}
          cy={height * 0.3}
          r="4"
          fill="url(#particleGradient)"
          opacity={particle1}
        />
        <AnimatedCircle
          cx={width * 0.8}
          cy={height * 0.2}
          r="6"
          fill="url(#particleGradient)"
          opacity={particle2}
        />
        <AnimatedCircle
          cx={width * 0.1}
          cy={height * 0.7}
          r="3"
          fill="url(#particleGradient)"
          opacity={particle3}
        />
        <AnimatedCircle
          cx={width * 0.9}
          cy={height * 0.8}
          r="5"
          fill="url(#particleGradient)"
          opacity={particle4}
        />
        <AnimatedCircle
          cx={width * 0.5}
          cy={height * 0.15}
          r="4"
          fill="url(#particleGradient)"
          opacity={particle5}
        />
      </Svg>

      <View style={styles.content}>
        {/* Animated Rings */}
        <View style={styles.ringsContainer}>
          <Animated.View
            style={[
              styles.ring,
              styles.ring1,
              {
                transform: [{ scale: ring1Scale }],
                opacity: ring1Scale,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.ring,
              styles.ring2,
              {
                transform: [{ scale: ring2Scale }],
                opacity: ring2Scale.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.6],
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.ring,
              styles.ring3,
              {
                transform: [{ scale: ring3Scale }],
                opacity: ring3Scale.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.3],
                }),
              },
            ]}
          />
        </View>

        {/* Logo Container with Glow */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoOpacity,
              transform: [
                { scale: Animated.multiply(logoScale, pulseAnimation) },
                { rotate: logoRotationInterpolate },
              ],
            },
          ]}
        >
          {/* Glow Effect */}
          <Animated.View
            style={[
              styles.glowEffect,
              {
                opacity: glowAnimation,
                transform: [{ scale: pulseAnimation }],
              },
            ]}
          />

          {/* Logo Wrapper */}
          <View style={styles.logoWrapper}>
            <Image
              source={require('../assets/images/ludolooto.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            {/* Shimmer Effect */}
            <Animated.View
              style={[
                styles.shimmerEffect,
                {
                  transform: [{ translateX: shimmerTranslateX }],
                },
              ]}
            />
          </View>
        </Animated.View>

        {/* Animated Title */}
        <Animated.View
          style={[
            styles.titleContainer,
            {
              opacity: titleOpacity,
              transform: [
                { scale: titleScale },
                { translateY: titleTranslateY },
              ],
            },
          ]}
        >
          <Text style={styles.title}>LUDO LOOTO</Text>
          <View style={styles.titleUnderline} />
        </Animated.View>

        {/* Animated Tagline */}
        <Animated.View
          style={[
            styles.taglineContainer,
            {
              opacity: taglineOpacity,
              transform: [{ translateY: taglineTranslateY }],
            },
          ]}
        >
          <View style={styles.taglineWrapper}>
            <View style={styles.taglineDot} />
            <Text style={styles.tagline}>Play</Text>
            <View style={styles.taglineDot} />
            <Text style={styles.tagline}>Win</Text>
            <View style={styles.taglineDot} />
            <Text style={styles.tagline}>Earn</Text>
            <View style={styles.taglineDot} />
          </View>
        </Animated.View>

        {/* Loading Indicator */}
        <Animated.View
          style={[
            styles.loadingContainer,
            { opacity: taglineOpacity },
          ]}
        >
          <View style={styles.loadingBar}>
            <Animated.View
              style={[
                styles.loadingProgress,
                {
                  transform: [{
                    scaleX: loadingProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 1],
                    })
                  }]
                },
              ]}
            />
          </View>
          <Text style={styles.loadingText}>Loading your gaming experience...</Text>
        </Animated.View>
      </View>

      {/* Corner Decorations */}
      <View style={styles.cornerDecorations}>
        <Animated.View
          style={[
            styles.cornerDecor,
            styles.topLeft,
            { opacity: backgroundOpacity },
          ]}
        />
        <Animated.View
          style={[
            styles.cornerDecor,
            styles.topRight,
            { opacity: backgroundOpacity },
          ]}
        />
        <Animated.View
          style={[
            styles.cornerDecor,
            styles.bottomLeft,
            { opacity: backgroundOpacity },
          ]}
        />
        <Animated.View
          style={[
            styles.cornerDecor,
            styles.bottomRight,
            { opacity: backgroundOpacity },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  backgroundGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  ringsContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 1000,
  },
  ring1: {
    width: 200,
    height: 200,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  ring2: {
    width: 280,
    height: 280,
    borderColor: 'rgba(96, 165, 250, 0.2)',
  },
  ring3: {
    width: 360,
    height: 360,
    borderColor: 'rgba(147, 197, 253, 0.1)',
  },
  logoContainer: {
    marginBottom: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowEffect: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 20,
  },
  logoWrapper: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.4,
    shadowRadius: 25,
    elevation: 15,
    borderWidth: 3,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    overflow: 'hidden',
  },
  logo: {
    width: 100,
    height: 100,
  },
  shimmerEffect: {
    position: 'absolute',
    top: 0,
    left: -50,
    right: -50,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: [{ skewX: '-20deg' }],
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 3,
    textShadowColor: 'rgba(59, 130, 246, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginBottom: 8,
  },
  titleUnderline: {
    width: 80,
    height: 4,
    backgroundColor: '#3B82F6',
    borderRadius: 2,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  taglineContainer: {
    marginBottom: 40,
  },
  taglineWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    marginHorizontal: 8,
  },
  taglineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#60A5FA',
    shadowColor: '#60A5FA',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 3,
  },
  loadingContainer: {
    alignItems: 'center',
    width: '100%',
  },
  loadingBar: {
    width: 200,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  loadingProgress: {
    width: '100%',
    height: '100%',
    backgroundColor: '#60A5FA',
    borderRadius: 2,
    shadowColor: '#60A5FA',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 3,
    transformOrigin: 'left',
  },
  loadingText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  cornerDecorations: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  cornerDecor: {
    position: 'absolute',
    width: 60,
    height: 60,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 30,
  },
  topLeft: {
    top: 50,
    left: 20,
    transform: [{ rotate: '45deg' }],
  },
  topRight: {
    top: 80,
    right: 30,
    transform: [{ rotate: '135deg' }],
  },
  bottomLeft: {
    bottom: 100,
    left: 40,
    transform: [{ rotate: '225deg' }],
  },
  bottomRight: {
    bottom: 60,
    right: 20,
    transform: [{ rotate: '315deg' }],
  },
});