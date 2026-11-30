import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

const COLORS = ['#35705A', '#F2B544', '#E07A6A', '#5B7DB1', '#8A72B5', '#8CC3A3'];
const PIECES = Array.from({ length: 36 }, (_, i) => ({
  // Reparto fijo pero irregular, sin números aleatorios al pintar.
  left: ((i * 37) % 100) / 100,
  delay: (i % 9) * 70,
  drift: ((i * 53) % 120) - 60,
  spin: 360 + ((i * 97) % 540),
  color: COLORS[i % COLORS.length],
}));

function Piece({ piece, width, height }: { piece: (typeof PIECES)[number]; width: number; height: number }) {
  const fall = useSharedValue(0);
  useEffect(() => {
    fall.set(withDelay(piece.delay, withTiming(1, { duration: 2000, easing: Easing.in(Easing.quad) })));
  }, [fall, piece.delay]);
  const style = useAnimatedStyle(() => ({
    opacity: fall.get() > 0.85 ? (1 - fall.get()) / 0.15 : 1,
    transform: [
      { translateX: piece.left * width + piece.drift * fall.get() },
      { translateY: -20 + fall.get() * height },
      { rotate: `${piece.spin * fall.get()}deg` },
    ],
  }));
  return <Animated.View style={[styles.piece, { backgroundColor: piece.color }, style]} />;
}

/** Lluvia de confeti para celebrar. No intercepta los toques. */
export function Confetti() {
  const { width, height } = useWindowDimensions();
  if (useReducedMotion()) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {PIECES.map((piece, i) => (
        <Piece key={i} piece={piece} width={width} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { pointerEvents: 'none', overflow: 'hidden' },
  piece: { position: 'absolute', width: 9, height: 14, borderRadius: 2 },
});
