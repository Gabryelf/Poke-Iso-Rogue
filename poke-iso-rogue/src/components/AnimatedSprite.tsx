import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { FrameList } from '../utils/spriteLoader';

interface Props {
  frames: FrameList;
  fps?: number;         // кадров в секунду (по умолчанию 8)
  size: number;
  fallbackColor: string;
  label?: string;
  paused?: boolean;     // если true — стоит на первом кадре
}

export function AnimatedSprite({
  frames,
  fps = 8,
  size,
  fallbackColor,
  label,
  paused = false,
}: Props) {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (paused || frames.length <= 1) {
      setFrameIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setFrameIndex(i => (i + 1) % frames.length);
    }, 1000 / fps);
    return () => clearInterval(interval);
  }, [frames, fps, paused]);

  if (!frames || frames.length === 0) {
    return (
      <View
        style={[
          styles.fallback,
          { width: size, height: size, backgroundColor: fallbackColor },
        ]}
      >
        {label ? <Text style={styles.label}>{label}</Text> : null}
      </View>
    );
  }

  return (
    <Image
      source={frames[frameIndex]}
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
});