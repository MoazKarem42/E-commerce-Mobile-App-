import { AlertTriangle } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import type { AppTheme } from '@/theme';
import type { TextDirection } from '@/types/common';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryInnerProps extends ErrorBoundaryProps {
  theme: AppTheme;
  direction: TextDirection;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

function ErrorBoundaryFallback({
  errorMessage,
  onReset,
  theme,
  direction,
}: {
  errorMessage: string | null;
  onReset: () => void;
  theme: AppTheme;
  direction: TextDirection;
}) {
  const { t } = useTranslation();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          padding: theme.spacing.xxl,
          gap: theme.spacing.md,
          direction,
        },
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.colors.errorSoft,
            borderColor: theme.colors.errorBorder,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <AlertTriangle size={theme.sizing.iconSize.xxl} color={theme.colors.error} />
      </View>

      <AppText variant="sectionTitle" color="textPrimary" align="center">
        {t('errors.unexpectedTitle')}
      </AppText>

      <AppText variant="bodySmall" color="textSecondary" align="center">
        {__DEV__ && errorMessage ? errorMessage : t('errors.unexpectedMessage')}
      </AppText>

      <View style={{ marginTop: theme.spacing.xs }}>
        <AppButton label={t('common.retry')} variant="primary" onPress={onReset} />
      </View>
    </View>
  );
}

class ErrorBoundaryInner extends React.Component<ErrorBoundaryInnerProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || null,
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    if (__DEV__) {
      console.error('[ErrorBoundary]', error, info.componentStack);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorBoundaryFallback
          errorMessage={this.state.errorMessage}
          onReset={this.handleReset}
          theme={this.props.theme}
          direction={this.props.direction}
        />
      );
    }

    return this.props.children;
  }
}

export function ErrorBoundary({ children }: ErrorBoundaryProps) {
  const { theme } = useAppTheme();
  const { direction } = useDirection();

  return (
    <ErrorBoundaryInner theme={theme} direction={direction}>
      {children}
    </ErrorBoundaryInner>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
