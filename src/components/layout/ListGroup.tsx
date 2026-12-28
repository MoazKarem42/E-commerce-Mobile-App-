import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface ListGroupProps {
  title?: string;
  footer?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function ListGroup({ title, footer, children, style }: ListGroupProps) {
  const { theme } = useAppTheme();
  const items = React.Children.toArray(children).filter(Boolean);

  return (
    <View style={[styles.wrapper, { gap: theme.spacing.sm }, style]}>
      {title ? (
        <AppText
          variant="overline"
          color="textMuted"
          style={{ paddingHorizontal: theme.spacing.xs }}
        >
          {title}
        </AppText>
      ) : null}

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surfaceCard,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.card,
          },
        ]}
      >
        {items.map((child, index) => (
          <React.Fragment key={index}>
            {child}
            {index < items.length - 1 ? (
              <View
                style={[
                  styles.divider,
                  {
                    backgroundColor: theme.colors.divider,
                  },
                ]}
              />
            ) : null}
          </React.Fragment>
        ))}
      </View>

      {footer ? (
        <AppText
          variant="caption"
          color="textMuted"
          style={{ paddingHorizontal: theme.spacing.xs }}
        >
          {footer}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    width: '100%',
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
