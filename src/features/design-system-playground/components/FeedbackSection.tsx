import { BellRing, PackageOpen, SlidersHorizontal, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppBottomSheet,
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  InlineBanner,
  ListRowSkeleton,
  LoadingIndicator,
  OfflineBanner,
  ProductCardSkeleton,
} from '@/components/feedback';
import { AppButton, AppSurface, AppText, FilterChip } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';

import { PlaygroundGroup, PlaygroundSection } from './PlaygroundSection';

export function FeedbackSection() {
  const { theme } = useAppTheme();
  const { language, rowDirection } = useDirection();
  const { notify } = useToast();
  const isAr = language === 'ar';

  const [dialogVisible, setDialogVisible] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState('Nothing');

  return (
    <PlaygroundSection
      title={isAr ? 'التنبيهات والنوافذ (Feedback)' : 'Feedback & Overlays'}
      subtitle={
        isAr
          ? 'مؤشرات التحميل والهياكل المؤقتة والحالات الفارغة والأخطاء والنوافذ التفاعلية.'
          : 'Loaders, skeletons, empty/error states, banners, toast, confirm dialog, and bottom sheet.'
      }
    >
      <PlaygroundGroup label="LoadingIndicator">
        <AppSurface variant="card" padding="md">
          <View style={[styles.loaderRow, { flexDirection: rowDirection, gap: theme.spacing.xl }]}>
            <LoadingIndicator size="sm" label={isAr ? 'صغير' : 'Small'} />
            <LoadingIndicator size="md" label={isAr ? 'متوسط' : 'Medium'} />
            <LoadingIndicator size="lg" tone="muted" label={isAr ? 'هادئ' : 'Muted'} />
          </View>
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="Skeleton (ProductCardSkeleton · ListRowSkeleton)">
        <View style={[styles.gridRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <View style={styles.flexOne}>
            <ProductCardSkeleton />
          </View>
          <View style={styles.flexOne}>
            <ProductCardSkeleton />
          </View>
        </View>
        <AppSurface variant="card" padding="none">
          <ListRowSkeleton />
          <ListRowSkeleton showTrailing={false} />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="EmptyState (open · card)">
        <EmptyState
          layout="open"
          tone="neutral"
          icon={PackageOpen}
          title={isAr ? 'السلة فارغة حالياً' : 'Your cart is empty'}
          description={
            isAr
              ? 'ابدأ بتصفح المنتجات لإضافة ما يعجبك.'
              : 'Browse Z Line Store electronics to add items here.'
          }
          actionLabel={isAr ? 'تصفح المنتجات' : 'Explore catalog'}
          onAction={() => {}}
          compact
        />
        <EmptyState
          layout="card"
          tone="brand"
          icon={PackageOpen}
          badgeLabel={isAr ? 'قريباً' : 'NEW'}
          title={isAr ? 'لا توجد طلبات سابقة' : 'No orders yet'}
          description={
            isAr
              ? 'ستظهر جميع طلباتك وحالات التوصيل هنا.'
              : 'Once you place an order, you can track it here.'
          }
          actionLabel={isAr ? 'تسوق الآن' : 'Shop now'}
          onAction={() => {}}
          compact
        />
      </PlaygroundGroup>

      <PlaygroundGroup label="ErrorState">
        <ErrorState
          title={isAr ? 'تعذر تحميل المنتجات' : 'Failed to load products'}
          description={
            isAr
              ? 'تحقق من اتصال الإنترنت ثم أعد المحاولة.'
              : 'Check your connection and try again.'
          }
          onRetry={() => notify(isAr ? 'إعادة المحاولة...' : 'Retrying...', { tone: 'info' })}
        />
      </PlaygroundGroup>

      <PlaygroundGroup label="InlineBanner · OfflineBanner">
        <View style={{ gap: theme.spacing.sm }}>
          <InlineBanner
            tone="info"
            title={isAr ? 'معلومة' : 'Info'}
            message={
              isAr ? 'شحن مجاني للطلبات فوق 2,000 ج.م.' : 'Free shipping on orders above 2,000 EGP.'
            }
          />
          <InlineBanner
            tone="success"
            title={isAr ? 'تم التطبيق' : 'Coupon applied'}
            message={isAr ? 'وفرت 500 ج.م على طلبك.' : 'You saved 500 EGP on this order.'}
          />
          <InlineBanner
            tone="warning"
            title={isAr ? 'تنبيه السعر' : 'Price changed'}
            message={
              isAr
                ? 'تم تحديث سعر أحد المنتجات في السلة.'
                : 'An item price changed since you added it.'
            }
          />
          <InlineBanner
            tone="danger"
            title={isAr ? 'فشل العملية' : 'Action failed'}
            message={isAr ? 'تعذر التحقق من رمز الخصم.' : 'Unable to verify promo code right now.'}
          />
          <AppSurface variant="card" padding="none" style={styles.clip}>
            <OfflineBanner visible onRetry={() => {}} />
          </AppSurface>
        </View>
      </PlaygroundGroup>

      <PlaygroundGroup label="Interactive Overlays (Toast · Dialog · BottomSheet)">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.sm }}>
          <AppButton
            label={isAr ? 'إظهار إشعار Toast' : 'Show Toast / Snackbar'}
            variant="secondary"
            fullWidth
            startIcon={
              <BellRing size={theme.sizing.iconSize.sm} color={theme.colors.textPrimary} />
            }
            onPress={() =>
              notify(
                isAr
                  ? 'هاتف Nothing Phone (2a) جاهز لإتمام الطلب.'
                  : 'Nothing Phone (2a) is ready for checkout.',
                {
                  title: isAr ? 'تمت الإضافة للسلة' : 'Added to cart',
                  tone: 'success',
                },
              )
            }
          />
          <AppButton
            label={isAr ? 'فتح نافذة تأكيد الحذف' : 'Open Destructive Dialog'}
            variant="destructive"
            fullWidth
            startIcon={
              <Trash2 size={theme.sizing.iconSize.sm} color={theme.colors.errorForeground} />
            }
            onPress={() => setDialogVisible(true)}
          />
          <AppButton
            label={isAr ? 'فتح اللوحة السفلية' : 'Open Bottom Sheet'}
            variant="primary"
            fullWidth
            startIcon={
              <SlidersHorizontal
                size={theme.sizing.iconSize.sm}
                color={theme.colors.accentForeground}
              />
            }
            onPress={() => setSheetVisible(true)}
          />
        </AppSurface>
      </PlaygroundGroup>

      <ConfirmationDialog
        visible={dialogVisible}
        tone="danger"
        title={isAr ? 'حذف العنوان؟' : 'Delete address?'}
        description={
          isAr
            ? 'لا يمكن التراجع عن حذف عنوان التوصيل هذا.'
            : 'This shipping address will be permanently removed.'
        }
        cancelLabel={isAr ? 'إلغاء' : 'Cancel'}
        confirmLabel={isAr ? 'حذف' : 'Delete'}
        onCancel={() => setDialogVisible(false)}
        onConfirm={() => {
          setDialogVisible(false);
          notify(isAr ? 'تم حذف العنوان' : 'Address deleted', { tone: 'success' });
        }}
      />

      <AppBottomSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        title={isAr ? 'تصفية المنتجات' : 'Filter catalog'}
        subtitle={isAr ? 'اختر العلامة التجارية المفضلة' : 'Choose your preferred hardware brand'}
        footer={
          <AppButton
            label={isAr ? 'تطبيق الفلتر' : 'Apply filter'}
            variant="primary"
            fullWidth
            onPress={() => {
              setSheetVisible(false);
              notify(`${isAr ? 'تم تطبيق:' : 'Filter applied:'} ${selectedBrand}`, {
                tone: 'info',
              });
            }}
          />
        }
      >
        <View style={{ gap: theme.spacing.md }}>
          <AppText variant="bodySmall" color="textSecondary">
            {isAr
              ? 'هذا مثال تفاعلي لمكون AppBottomSheet مع زر إجراء ثابت بالأسفل.'
              : 'Live preview of AppBottomSheet with dynamic sizing and a pinned footer CTA.'}
          </AppText>
          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            {['Nothing', 'Sony', 'Google', 'Anker'].map((brand) => (
              <FilterChip
                key={brand}
                label={brand}
                selected={selectedBrand === brand}
                onPress={() => setSelectedBrand(brand)}
              />
            ))}
          </View>
        </View>
      </AppBottomSheet>
    </PlaygroundSection>
  );
}

const styles = StyleSheet.create({
  loaderRow: {
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  gridRow: {
    alignItems: 'stretch',
  },
  flexOne: {
    flex: 1,
  },
  wrapRow: {
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  clip: {
    overflow: 'hidden',
  },
});
