import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  Modal, StyleSheet, ScrollView, Platform,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';

interface ColorPickerModalProps {
  visible: boolean;
  currentColor?: string;
  onSelect: (color: string) => void;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#FF0000', '#E91E63', '#9C27B0', '#673AB7',
  '#3F51B5', '#2196F3', '#1976D2', '#03A9F4',
  '#00BCD4', '#009688', '#4CAF50', '#388E3C',
  '#8BC34A', '#CDDC39', '#FFEB3B', '#FFC107',
  '#FF9800', '#F57C00', '#FF5722', '#795548',
  '#9E9E9E', '#607D8B', '#212121', '#FFFFFF',
];

export const ColorPickerModal = ({ visible, currentColor, onSelect, onClose }: ColorPickerModalProps) => {
  const [hex, setHex] = useState('');

  useEffect(() => {
    if (visible) {
      setHex(currentColor || '#FFFFFF');
    }
  }, [visible, currentColor]);

  const isValidHex = (c: string) => /^#[0-9A-Fa-f]{6}$/.test(c);

  const handleSelect = () => {
    const final = isValidHex(hex) ? hex.toUpperCase() : '#FFFFFF';
    onSelect(final);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Seleccionar color</Text>

          <View style={styles.previewRow}>
            <View style={[styles.preview, { backgroundColor: isValidHex(hex) ? hex : '#FFFFFF' }]} />
            <Text style={styles.hexLabel}>{isValidHex(hex) ? hex.toUpperCase() : 'Inválido'}</Text>
          </View>

          <Text style={styles.sectionTitle}>Colores predefinidos</Text>
          <View style={styles.grid}>
            {PRESET_COLORS.map((c) => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.swatch,
                  { backgroundColor: c },
                  hex.toUpperCase() === c && styles.swatchSelected,
                  c === '#FFFFFF' && styles.swatchWhite,
                ]}
                onPress={() => setHex(c)}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>Código hexadecimal</Text>
          <TextInput
            style={styles.hexInput}
            value={hex}
            onChangeText={(v) => setHex(v.startsWith('#') ? v : `#${v}`)}
            placeholder="#FFFFFF"
            autoCapitalize="characters"
            maxLength={7}
          />

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.selectBtn} onPress={handleSelect}>
              <Text style={styles.selectBtnText}>Seleccionar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.lg,
    ...Shadow.lg,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  preview: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  hexLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: Colors.text,
  },
  swatchWhite: {
    borderColor: Colors.divider,
  },
  hexInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.background,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  cancelBtn: {
    flex: 1,
    padding: Spacing.sm + 4,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  selectBtn: {
    flex: 1,
    padding: Spacing.sm + 4,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  selectBtnText: {
    fontSize: 16,
    color: Colors.textOnPrimary,
    fontWeight: '600',
  },
});
