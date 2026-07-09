import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { BibliotecaMultimedia } from '../../types/biblioteca';
import { getRecursoValor } from '../../utils/multimediaUtils';
import { getAbsoluteUrl } from '../../utils/urlUtils';
import { BorderRadius } from '../../theme/spacing';

interface MediaPreviewProps {
  recurso: BibliotecaMultimedia | null | undefined;
  size?: number;
  fallback?: string;
}

export const MediaPreview = ({ recurso, size = 48, fallback = '📍' }: MediaPreviewProps) => {
  const valor = getRecursoValor(recurso, fallback);

  if (!recurso) {
    return (
      <View style={[styles.container, { width: size, height: size, borderRadius: BorderRadius.md }]}>
        <Text style={[styles.fallback, { fontSize: size * 0.5 }]}>{fallback}</Text>
      </View>
    );
  }

  if (recurso.tipo === 'emoji') {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Text style={[styles.emoji, { fontSize: size * 0.7 }]}>{recurso.valor}</Text>
      </View>
    );
  }

  if (recurso.tipo === 'imagen' || recurso.tipo === 'svg' || recurso.tipo === 'sticker') {
    const imageUrl = getAbsoluteUrl(recurso.url);
    if (imageUrl) {
      return (
        <Image
          source={{ uri: imageUrl }}
          style={[styles.image, { width: size, height: size, borderRadius: BorderRadius.md }]}
          resizeMode="cover"
        />
      );
    }
    return (
      <View style={[styles.container, { width: size, height: size, borderRadius: BorderRadius.md }]}>
        <Text style={[styles.fallback, { fontSize: size * 0.5 }]}>{fallback}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Text style={[styles.text, { fontSize: size * 0.35 }]} numberOfLines={2}>
        {recurso.valor || fallback}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
  },
  emoji: {
    textAlign: 'center',
  },
  image: {
    backgroundColor: '#F0F0F0',
  },
  fallback: {
    textAlign: 'center',
  },
  text: {
    color: '#757575',
    textAlign: 'center',
    paddingHorizontal: 4,
  },
});
