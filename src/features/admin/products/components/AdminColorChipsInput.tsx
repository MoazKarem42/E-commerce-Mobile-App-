import type { TFunction } from 'i18next';
import { Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppField } from '@/components/forms/AppField';
import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { FilterChip } from '@/components/ui/FilterChip';
import { resolveColorHex } from '@/features/products';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_PRODUCT_COLOR_PRESETS } from '../constants';

function getColorDisplayLabel(color: string, t: TFunction): string {
  switch (color.trim().toLowerCase()) {
    case 'black':
      return t('admin.products.colorPresetLabels.black');
    case 'white':
      return t('admin.products.colorPresetLabels.white');
    case 'silver':
      return t('admin.products.colorPresetLabels.silver');
    case 'gray':
      return t('admin.products.colorPresetLabels.gray');
    case 'red':
      return t('admin.products.colorPresetLabels.red');
    case 'blue':
      return t('admin.products.colorPresetLabels.blue');
    case 'green':
      return t('admin.products.colorPresetLabels.green');
    case 'gold':
      return t('admin.products.colorPresetLabels.gold');
    default:
      return color;
  }
}

export interface AdminColorChipsInputProps {
  colors: readonly string[];
  onAddColor: (color: string) => void;
  onRemoveColor: (color: string) => void;
  onTogglePresetColor: (color: string) => void;
  error?: string;
  disabled?: boolean;
}

export function AdminColorChipsInput({
  colors,
  onAddColor,
  onRemoveColor,
  onTogglePresetColor,
  error,
  disabled = false,
}: AdminColorChipsInputProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [colorInput, setColorInput] = useState('');

  const handleAdd = () => {
    const trimmed = colorInput.trim();
    if (!trimmed) {
      return;
    }
    onAddColor(trimmed);
    setColorInput('');
  };

  return (
    <AppField label={t('admin.products.fields.colors')} error={error}>
      <View style={{ gap: theme.spacing.sm }}>
        <View style={[styles.inputRow, { gap: theme.spacing.sm }]}>
          <View style={styles.inputFlex}>
            <AppInput
              placeholder={t('admin.products.fields.colorsPlaceholder')}
              value={colorInput}
              onChangeText={setColorInput}
              editable={!disabled}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={handleAdd}
              forceLTR
            />
          </View>
          <AppButton
            label={t('admin.products.fields.addColor')}
            variant="secondary"
            size="md"
            disabled={disabled || colorInput.trim().length === 0}
            startIcon={<Plus size={theme.sizing.iconSize.sm} color={theme.colors.textPrimary} />}
            onPress={handleAdd}
            style={{ minHeight: theme.sizing.inputHeight.md }}
          />
        </View>

        {colors.length > 0 ? (
          <View style={[styles.chipsWrap, { gap: theme.spacing.xs }]}>
            {colors.map((color) => {
              const displayLabel = getColorDisplayLabel(color, t);
              return (
                <View key={color} style={styles.chipItem}>
                  <FilterChip
                    label={displayLabel}
                    selected
                    disabled={disabled}
                    onRemove={() => onRemoveColor(color)}
                    removeAccessibilityLabel={`${t('common.remove')} ${displayLabel}`}
                  />
                </View>
              );
            })}
          </View>
        ) : null}

        <View style={{ gap: theme.spacing.xs }}>
          <AppText variant="caption" color="textMuted">
            {t('admin.products.fields.colorPresets')}
          </AppText>
          <View style={[styles.chipsWrap, { gap: theme.spacing.xs }]}>
            {ADMIN_PRODUCT_COLOR_PRESETS.map((preset) => {
              const isSelected = colors.some(
                (color) => color.toLowerCase() === preset.toLowerCase(),
              );
              const swatchHex = resolveColorHex(preset);
              return (
                <View key={preset} style={[styles.presetRow, { gap: theme.spacing.xxs }]}>
                  {swatchHex ? (
                    <View
                      style={{
                        width: theme.spacing.sm + theme.spacing.xxs,
                        height: theme.spacing.sm + theme.spacing.xxs,
                        borderWidth: theme.sizing.borderWidth,
                        backgroundColor: swatchHex,
                        borderColor: theme.colors.borderStrong,
                        borderRadius: theme.radius.pill,
                      }}
                    />
                  ) : null}
                  <FilterChip
                    label={getColorDisplayLabel(preset, t)}
                    selected={isSelected}
                    disabled={disabled}
                    onPress={() => onTogglePresetColor(preset)}
                  />
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </AppField>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputFlex: {
    flex: 1,
    minWidth: 0,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  chipItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
