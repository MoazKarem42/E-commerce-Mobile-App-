import React from 'react';
import { StyleSheet, View } from 'react-native';

import i18n from '@/localization/i18n';
import { darkTheme } from '@/theme';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Global React render ErrorBoundary.
 * Catches unexpected UI crashes and allows the user to reset the screen cleanly.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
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
        <View style={styles.container}>
          <AppText variant="h2" color="textPrimary" align="center">
            {i18n.t('errors.unexpectedTitle')}
          </AppText>
          <AppText variant="bodySmall" color="textSecondary" align="center">
            {this.state.errorMessage ?? i18n.t('errors.unexpectedMessage')}
          </AppText>
          <AppButton label={i18n.t('common.retry')} onPress={this.handleReset} />
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: darkTheme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: darkTheme.spacing.xxl,
    gap: darkTheme.spacing.md,
  },
});
