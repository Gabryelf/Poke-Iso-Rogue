import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

interface Props {
  source: any | null;
  size: number;
  fallbackColor: string;
  label?: string;
}

export function SpriteOrFallback({ source, size, fallbackColor, label }: Props) {
  if (source) {
    return (
      <Image
        source={source}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    );
  }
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