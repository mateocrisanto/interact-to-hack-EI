import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet } from 'react-native';

type Props = {
  size?: number;
  variant?: 'idle' | 'loading';
};

export function NoobyMascot({ size = 168, variant = 'idle' }: Props) {
  const [translateY] = useState(() => new Animated.Value(0));
  const [rotate] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));
  const [reduceMotion, setReduceMotion] = useState(false);
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    translateY.stopAnimation();
    rotate.stopAnimation();
    scale.stopAnimation();
    translateY.setValue(0);
    rotate.setValue(0);
    scale.setValue(1);

    if (reduceMotion) return;

    const idle = Animated.parallel([
      Animated.loop(
        Animated.sequence([
          Animated.timing(translateY, {
            toValue: -8,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
        ]),
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(rotate, {
            toValue: 1,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
          Animated.timing(rotate, {
            toValue: -1,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
        ]),
      ),
    ]);

    const loading = Animated.parallel([
      Animated.loop(
        Animated.sequence([
          Animated.timing(translateY, {
            toValue: -14,
            duration: 420,
            easing: Easing.out(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 420,
            easing: Easing.in(Easing.quad),
            useNativeDriver,
          }),
        ]),
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(rotate, {
            toValue: -4,
            duration: 420,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
          Animated.timing(rotate, {
            toValue: 4,
            duration: 420,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
          Animated.timing(rotate, {
            toValue: 0,
            duration: 420,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
        ]),
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.04,
            duration: 630,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 630,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
        ]),
      ),
    ]);

    const animation = variant === 'loading' ? loading : idle;
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, rotate, scale, translateY, useNativeDriver, variant]);

  return (
    <Animated.Image
      accessibilityLabel="Nooby, mascota de Interact2Hack"
      accessibilityRole="image"
      resizeMode="contain"
      source={require('../../assets/brand/nooby-original.png')}
      style={[
        styles.image,
        {
          width: size,
          height: size * 1.208,
          transform: [
            { translateY },
            { rotate: rotate.interpolate({ inputRange: [-4, 4], outputRange: ['-4deg', '4deg'] }) },
            { scale },
          ],
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    alignSelf: 'center',
  },
});
