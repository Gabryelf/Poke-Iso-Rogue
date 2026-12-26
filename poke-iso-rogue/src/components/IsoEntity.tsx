import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { worldToScreen } from '../utils/iso';

interface Props {
  worldX: number;
  worldY: number;
  color: string;
  label: string;
  size?: number;
  zIndex?: number;
}

export function IsoEntity({ worldX, worldY, color, label, size = 48, zIndex = 0 }: Props) {
  const { sx, sy } = worldToScreen(worldX, worldY);

  return (
    <View
      style={[
        styles.container,
        {
          left: sx - size / 2,
          top: sy - size,
          width: size,
          height: size,
          backgroundColor: color,
          zIndex,
        },
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  label: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
});