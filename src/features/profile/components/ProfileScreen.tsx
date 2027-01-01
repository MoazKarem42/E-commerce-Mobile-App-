import {
  BookOpen,
  ChevronRight,
  FileText,
  Globe,
  Heart,
  HelpCircle,
  Info,
  KeyRound,
  MapPin,
  MessageSquare,
  Moon,
  Package,
  ShieldCheck,
  Sun,
  TicketPercent,
  User,
  UserCog,
} from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListRowSkeleton } from '@/components/feedback/Skeleton';
import { AppHeader } from '@/components/layout/AppHeader';
import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { AppSwitch } from '@/components/forms/AppSwitch';
import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppButton } from '@/components/ui/AppButton';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useProfileScreen } from '../hooks/useProfileScreen';

export function ProfileScreen() {
  const { theme } = useAppTheme();
  const { rowDirection, iconMirrorStyle } = useDirection();
  const { t } = useTranslation();
  const profile = useProfileScreen();

  const preferencesGroup = (
    <ListGroup title={t('profile.preferencesSection')}>
      <ListRow
        leadingIcon={Globe}
        title={t('profile.language')}
        value={profile.languageValue}
        onPress={profile.handlers.handleToggleLanguage}
      />
      <ListRow
        leadingIcon={profile.isDarkMode ? Moon : Sun}
        title={t('profile.appearance')}
        value={profile.themeModeLabel}
        showChevron={false}
        trailing={
          <AppSwitch
            value={profile.isDarkMode}
            onValueChange={profile.handlers.handleToggleTheme}
            accessibilityLabel={t('profile.appearance')}
          />
        }
        onPress={profile.handlers.handleToggleTheme}
      />
    </ListGroup>
  );

  const storeSupportGroup = (
    <ListGroup title={t('profile.storeSupportSection')}>
      <ListRow
        leadingIcon={BookOpen}
        title={t('profile.techJournal')}
        onPress={profile.handlers.handleOpenBlogs}
      />
      <ListRow
        leadingIcon={Info}
        title={t('profile.aboutStore')}
        onPress={profile.handlers.handleOpenAbout}
      />
      <ListRow
        leadingIcon={HelpCircle}
        title={t('profile.faqs')}
        onPress={profile.handlers.handleOpenFaqs}
      />
      <ListRow
        leadingIcon={MessageSquare}
        title={t('profile.contactSupport')}
        onPress={profile.handlers.handleOpenContactSupport}
      />
      <ListRow
        leadingIcon={ShieldCheck}
        title={t('profile.privacyPolicy')}
        onPress={profile.handlers.handleOpenPrivacyPolicy}
      />
      <ListRow
        leadingIcon={FileText}
        title={t('profile.termsConditions')}
        onPress={profile.handlers.handleOpenTermsConditions}
      />
    </ListGroup>
  );

  if (!profile.isHydrating && !profile.isAuthenticated) {
    return (
      <ScreenContainer scroll={false} padded={false} backgroundVariant="secondary">
        <AppHeader
          brandName={t('app.name')}
          languageLabel={t('auth.languageToggle')}
          onToggleLanguage={profile.handlers.handleToggleLanguage}
        />
        <ScrollView
          contentContainerStyle={[
            styles.guestContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingVertical: theme.spacing.xl,
              gap: theme.spacing.xl,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <EmptyState
            layout="card"
            tone="brand"
            icon={User}
            title={t('profile.guestTitle')}
            description={t('profile.guestDescription')}
            actionLabel={t('profile.signInCta')}
            actionVariant="primary"
            onAction={profile.handlers.handleSignIn}
            secondaryActionLabel={t('profile.createAccountCta')}
            onSecondaryAction={profile.handlers.handleCreateAccount}
          />

          {preferencesGroup}

          {storeSupportGroup}
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll={false} padded={false} backgroundVariant="secondary">
      <AppHeader
        brandName={t('app.name')}
        languageLabel={t('auth.languageToggle')}
        onToggleLanguage={profile.handlers.handleToggleLanguage}
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxxl,
            gap: theme.spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {profile.isHydrating || profile.isLoadingProfile ? (
          <AppSurface variant="card" padding="sm">
            <ListRowSkeleton showAvatar showTrailing />
          </AppSurface>
        ) : profile.isProfileError ? (
          <ErrorState
            error={profile.profileError}
            onRetry={profile.handlers.handleRetryProfile}
            compact
          />
        ) : profile.user ? (
          <AppSurface
            variant="card"
            padding="lg"
            onPress={profile.handlers.handleOpenEditProfile}
            accessibilityLabel={t('profile.editProfile')}
          >
            <View
              style={[
                styles.userRow,
                {
                  flexDirection: rowDirection,
                  gap: theme.spacing.md,
                },
              ]}
            >
              <AppAvatar
                source={profile.user.profileImg || null}
                name={profile.user.name}
                size="md"
                bordered
              />
              <View style={[styles.userMeta, { gap: theme.spacing.xxs }]}>
                <AppText variant="subheading" color="textPrimary" numberOfLines={1}>
                  {profile.user.name}
                </AppText>
                <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
                  {profile.user.email}
                </AppText>
                {profile.user.phone ? (
                  <AppText variant="caption" color="textMuted" numberOfLines={1}>
                    {profile.user.phone}
                  </AppText>
                ) : null}
                {profile.memberSince ? (
                  <AppText variant="caption" color="textMuted" numberOfLines={1}>
                    {t('profile.memberSince', { date: profile.memberSince })}
                  </AppText>
                ) : null}
              </View>
              <View style={iconMirrorStyle}>
                <ChevronRight size={theme.sizing.iconSize.md} color={theme.colors.textMuted} />
              </View>
            </View>
          </AppSurface>
        ) : null}

        <ListGroup title={t('profile.accountSection')}>
          <ListRow
            leadingIcon={Package}
            title={t('profile.myOrders')}
            onPress={profile.handlers.handleOpenOrders}
          />
          <ListRow
            leadingIcon={MapPin}
            title={t('profile.savedAddresses')}
            onPress={profile.handlers.handleOpenAddresses}
          />
          <ListRow
            leadingIcon={Heart}
            title={t('profile.wishlist')}
            onPress={profile.handlers.handleOpenWishlist}
          />
          <ListRow
            leadingIcon={TicketPercent}
            title={t('profile.activeCoupons')}
            onPress={profile.handlers.handleOpenCoupons}
          />
          <ListRow
            leadingIcon={UserCog}
            title={t('profile.editProfile')}
            onPress={profile.handlers.handleOpenEditProfile}
          />
          <ListRow
            leadingIcon={KeyRound}
            title={t('profile.changePassword')}
            onPress={profile.handlers.handleOpenChangePassword}
          />
        </ListGroup>

        {preferencesGroup}

        {storeSupportGroup}

        <View style={[styles.actionsBlock, { gap: theme.spacing.md }]}>
          <AppButton
            label={t('profile.signOut')}
            variant="secondary"
            size="lg"
            fullWidth
            onPress={profile.handlers.handleOpenSignOutDialog}
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('profile.deactivateAccount')}
            hitSlop={theme.sizing.hitSlop.md}
            onPress={profile.handlers.handleOpenDeactivateDialog}
            style={({ pressed }) => [
              styles.deactivateLink,
              {
                minHeight: theme.sizing.minTouchTarget,
                opacity: pressed ? 0.65 : 1,
              },
            ]}
          >
            <AppText variant="label" color="error">
              {t('profile.deactivateAccount')}
            </AppText>
          </Pressable>
        </View>
      </ScrollView>

      <ConfirmationDialog
        visible={profile.isSignOutDialogVisible}
        tone="danger"
        title={t('profile.signOutDialogTitle')}
        description={t('profile.signOutDialogDescription')}
        confirmLabel={t('profile.signOutConfirm')}
        cancelLabel={t('common.cancel')}
        loading={profile.isSigningOut}
        onConfirm={() => {
          void profile.handlers.handleConfirmSignOut();
        }}
        onCancel={profile.handlers.handleCloseSignOutDialog}
      />

      <ConfirmationDialog
        visible={profile.isDeactivateDialogVisible}
        tone="danger"
        title={t('profile.deactivateDialogTitle')}
        description={t('profile.deactivateDialogDescription')}
        confirmLabel={t('profile.deactivateConfirm')}
        cancelLabel={t('common.cancel')}
        loading={profile.isDeactivating}
        onConfirm={() => {
          void profile.handlers.handleConfirmDeactivate();
        }}
        onCancel={profile.handlers.handleCloseDeactivateDialog}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  guestContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    flexGrow: 1,
  },
  userRow: {
    alignItems: 'center',
  },
  userMeta: {
    flex: 1,
  },
  actionsBlock: {
    width: '100%',
    alignItems: 'center',
  },
  deactivateLink: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
