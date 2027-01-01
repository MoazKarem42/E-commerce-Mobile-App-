import { Check, ChevronDown } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { AppField } from '@/components/forms/AppField';
import { SearchInput } from '@/components/forms/SearchInput';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AdminSelectOption {
  value: string;
  label: string;
  subtitle?: string;
}

export interface AdminSelectFieldProps {
  label?: string;
  required?: boolean;
  placeholder?: string;
  sheetTitle?: string;
  value?: string;
  options: readonly AdminSelectOption[];
  onChange: (value: string) => void;
  loading?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  searchable?: boolean;
  emptyLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function AdminSelectField({
  label,
  required = false,
  placeholder,
  sheetTitle,
  value,
  options,
  onChange,
  loading = false,
  disabled = false,
  error,
  helperText,
  searchable = true,
  emptyLabel,
  style,
}: AdminSelectFieldProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      return options;
    }
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(trimmed) ||
        option.subtitle?.toLowerCase().includes(trimmed),
    );
  }, [options, searchQuery]);

  const isDisabled = disabled || loading;

  const handleOpen = () => {
    if (isDisabled) {
      return;
    }
    setSearchQuery('');
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    handleClose();
  };

  return (
    <>
      <AppField
        label={label}
        required={required}
        error={error}
        helperText={helperText}
        style={style}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label ?? placeholder ?? t('admin.common.selectOption')}
          accessibilityState={{ disabled: isDisabled, expanded: isOpen }}
          disabled={isDisabled}
          onPress={handleOpen}
          style={({ pressed }) => [
            styles.trigger,
            {
              minHeight: theme.sizing.inputHeight.md,
              backgroundColor: theme.colors.surfaceControl,
              borderColor: error ? theme.colors.borderError : theme.colors.border,
              borderWidth: theme.sizing.borderWidth,
              borderRadius: theme.radius.input,
              paddingHorizontal: theme.spacing.md,
              gap: theme.spacing.sm,
              opacity: isDisabled ? 0.55 : pressed ? 0.8 : 1,
            },
          ]}
        >
          <AppText
            variant="body"
            color={selectedOption ? 'textPrimary' : 'textMuted'}
            numberOfLines={1}
            style={styles.triggerLabel}
          >
            {selectedOption?.label ?? placeholder ?? t('admin.common.selectOption')}
          </AppText>
          {loading ? (
            <ActivityIndicator size="small" color={theme.colors.textMuted} />
          ) : (
            <ChevronDown size={theme.sizing.iconSize.md} color={theme.colors.textMuted} />
          )}
        </Pressable>
      </AppField>

      <AppBottomSheet
        visible={isOpen}
        onClose={handleClose}
        title={sheetTitle ?? label ?? t('admin.common.selectOption')}
      >
        <View style={{ gap: theme.spacing.md }}>
          {searchable ? (
            <SearchInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t('admin.common.searchOptions')}
            />
          ) : null}

          {filteredOptions.length === 0 ? (
            <View style={{ paddingVertical: theme.spacing.xl }}>
              <AppText variant="bodySmall" color="textMuted" align="center">
                {emptyLabel ?? t('admin.common.noOptions')}
              </AppText>
            </View>
          ) : (
            <View>
              {filteredOptions.map((option, index) => {
                const isSelected = option.value === value;
                const isLast = index === filteredOptions.length - 1;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => handleSelect(option.value)}
                    style={({ pressed }) => [
                      styles.optionRow,
                      {
                        minHeight: theme.sizing.minTouchTarget + theme.spacing.xs,
                        paddingHorizontal: theme.spacing.md,
                        paddingVertical: theme.spacing.sm,
                        borderRadius: theme.radius.control,
                        borderBottomWidth: isLast || isSelected ? 0 : theme.sizing.borderWidth,
                        borderBottomColor: theme.colors.borderSubtle,
                        backgroundColor: isSelected
                          ? theme.colors.selectedSoft
                          : pressed
                            ? theme.colors.surfaceControl
                            : theme.colors.transparent,
                        gap: theme.spacing.sm,
                      },
                    ]}
                  >
                    <View style={[styles.optionText, { gap: theme.spacing.xxs }]}>
                      <AppText
                        variant="body"
                        color={isSelected ? 'accentText' : 'textPrimary'}
                        numberOfLines={1}
                      >
                        {option.label}
                      </AppText>
                      {option.subtitle ? (
                        <AppText variant="caption" color="textMuted" numberOfLines={1}>
                          {option.subtitle}
                        </AppText>
                      ) : null}
                    </View>
                    {isSelected ? (
                      <Check size={theme.sizing.iconSize.md} color={theme.colors.accentText} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </AppBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  triggerLabel: {
    flex: 1,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  optionText: {
    flex: 1,
  },
});
