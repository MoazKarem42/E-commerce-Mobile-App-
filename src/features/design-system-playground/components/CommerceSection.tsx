import { Headphones, Laptop, Smartphone, Watch } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AddressCard,
  BrandCard,
  CartItem,
  CategoryCard,
  ColorSelector,
  CouponCard,
  DiscountBadge,
  OrderCard,
  OrderSummaryCard,
  PriceDisplay,
  ProductCard,
  QuantityStepper,
  RatingDisplay,
  ReviewCard,
  StockIndicator,
} from '@/components/commerce';
import { AppSurface, AppText } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { formatCurrency } from '@/utils/format';

import { PlaygroundGroup, PlaygroundSection } from './PlaygroundSection';

export function CommerceSection() {
  const { theme } = useAppTheme();
  const { language, rowDirection } = useDirection();
  const { notify } = useToast();
  const isAr = language === 'ar';

  const [selectedColor, setSelectedColor] = useState('obsidian');
  const [normalQty, setNormalQty] = useState(2);
  const [minQty, setMinQty] = useState(1);
  const [maxQty, setMaxQty] = useState(3);
  const [wishlisted, setWishlisted] = useState(true);
  const [cartQty1, setCartQty1] = useState(1);
  const [cartQty2, setCartQty2] = useState(4);
  const [selectedAddress, setSelectedAddress] = useState<'home' | 'office'>('home');
  const [couponState, setCouponState] = useState<'default' | 'copied' | 'applied'>('default');

  const colorOptions = [
    { id: 'obsidian', label: isAr ? 'أسود' : 'Obsidian', colorHex: '#111114' },
    { id: 'porcelain', label: isAr ? 'أبيض' : 'Porcelain', colorHex: '#F5F5F7' },
    { id: 'titanium', label: isAr ? 'تيتانيوم' : 'Titanium', colorHex: '#A1A1AA' },
    {
      id: 'crimson',
      label: isAr ? 'قرمزي' : 'Crimson',
      colorHex: '#C00014',
      disabled: true,
    },
  ];

  const handleToast = (message: string) => {
    notify(message, { title: isAr ? 'معرض المكونات' : 'Playground', tone: 'info' });
  };

  return (
    <PlaygroundSection
      title={isAr ? 'مكونات المتجر (Commerce)' : 'Commerce Components'}
      subtitle={
        isAr
          ? 'الأسعار والتقييمات والمخزون والمنتجات والسلة والقسائم والطلبات.'
          : 'Pricing, badges, ratings, stock, selectors, cards, cart, coupons, addresses, orders, and reviews.'
      }
    >
      <PlaygroundGroup label="PriceDisplay · DiscountBadge · RatingDisplay · StockIndicator">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <View style={{ gap: theme.spacing.xs }}>
            <PriceDisplay amount={12999} originalAmount={15499} size="lg" />
            <PriceDisplay amount={4500} originalAmount={5200} size="md" />
            <PriceDisplay amount={1250} size="sm" tone="savings" />
          </View>

          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <DiscountBadge discountPercent={20} variant="solid" />
            <DiscountBadge discountPercent={15} variant="subtle" />
            <RatingDisplay rating={4.8} reviewCount={128} variant="inline" />
            <RatingDisplay rating={4.6} reviewCount={42} variant="chip" />
          </View>

          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <StockIndicator status="inStock" label={isAr ? 'متوفر' : 'In stock'} />
            <StockIndicator status="lowStock" count={3} label={isAr ? 'متبقي 3' : 'Low · 3 left'} />
            <StockIndicator status="outOfStock" label={isAr ? 'نفد المخزون' : 'Out of stock'} />
          </View>
          <StockIndicator
            status="insufficient"
            label={
              isAr ? 'الكمية المطلوبة غير متوفرة حالياً' : 'Only 2 units available for this item'
            }
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="ColorSelector">
        <AppSurface variant="card" padding="md">
          <ColorSelector
            title={isAr ? 'اللون' : 'Color'}
            options={colorOptions}
            selectedId={selectedColor}
            onSelect={setSelectedColor}
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="QuantityStepper">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="caption" color="textMuted">
                {isAr ? 'عادي' : 'Normal'}
              </AppText>
              <QuantityStepper value={normalQty} min={1} max={10} onChange={setNormalQty} />
            </View>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="caption" color="textMuted">
                {isAr ? 'الحد الأدنى' : 'At min'}
              </AppText>
              <QuantityStepper value={minQty} min={1} max={5} onChange={setMinQty} />
            </View>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="caption" color="textMuted">
                {isAr ? 'الحد الأقصى' : 'At max'}
              </AppText>
              <QuantityStepper value={maxQty} min={1} max={3} onChange={setMaxQty} />
            </View>
          </View>

          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="caption" color="textMuted">
                {isAr ? 'معطل' : 'Disabled'}
              </AppText>
              <QuantityStepper value={1} disabled onChange={() => {}} />
            </View>
            <QuantityStepper
              value={5}
              min={1}
              max={3}
              error
              errorMessage={isAr ? 'تجاوز الحد المتاح (3)' : 'Exceeds stock limit (3)'}
              onChange={() => {}}
            />
          </View>
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="ProductCard (Grid 2-col + Horizontal)">
        <View style={[styles.gridRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <ProductCard
            title={isAr ? 'سماعات Nothing Ear (a)' : 'Nothing Ear (a)'}
            subtitle={isAr ? 'عزل ضوضاء نشط' : 'Active noise cancelling'}
            price={3899}
            rating={4.7}
            reviewCount={84}
            onPress={() => handleToast('Nothing Ear (a)')}
            style={styles.gridItem}
          />
          <ProductCard
            title={isAr ? 'هاتف Nothing Phone (2a)' : 'Nothing Phone (2a)'}
            subtitle="256 GB · 12 GB RAM"
            price={14999}
            originalPrice={17499}
            discountPercent={14}
            rating={4.9}
            reviewCount={210}
            wishlisted={wishlisted}
            onToggleWishlist={() => setWishlisted((prev) => !prev)}
            onPress={() => handleToast('Nothing Phone (2a)')}
            style={styles.gridItem}
          />
        </View>

        <View style={[styles.gridRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <ProductCard
            title={isAr ? 'ساعة Pixel Watch 3' : 'Pixel Watch 3'}
            price={11500}
            outOfStock
            outOfStockLabel={isAr ? 'نفد المخزون' : 'Out of stock'}
            onPress={() => {}}
            style={styles.gridItem}
          />
          <ProductCard title="" price={0} loading style={styles.gridItem} />
        </View>

        <ProductCard
          variant="horizontal"
          title={isAr ? 'لوحة مفاتيح ميكانيكية لاسلكية' : 'Keychron K2 Pro Wireless'}
          subtitle={isAr ? 'سويتشات بنية · عربي/إنجليزي' : 'Brown switches · Hot-swap'}
          price={4299}
          originalPrice={4999}
          discountPercent={14}
          rating={4.8}
          reviewCount={56}
          addToCartLabel={isAr ? 'أضف للسلة' : 'Add to cart'}
          onAddToCart={() => handleToast(isAr ? 'تمت الإضافة للسلة' : 'Added to cart')}
          onRemove={() => handleToast(isAr ? 'تمت الإزالة من المفضلة' : 'Removed from wishlist')}
        />
      </PlaygroundGroup>

      <PlaygroundGroup label="CategoryCard · BrandCard">
        <View style={[styles.gridRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <CategoryCard
            title={isAr ? 'الهواتف' : 'Phones'}
            icon={Smartphone}
            variant="tile"
            onPress={() => {}}
            style={styles.flexOne}
          />
          <CategoryCard
            title={isAr ? 'الصوتيات' : 'Audio'}
            icon={Headphones}
            variant="tile"
            onPress={() => {}}
            style={styles.flexOne}
          />
          <CategoryCard
            title={isAr ? 'الساعات' : 'Watches'}
            icon={Watch}
            variant="tile"
            onPress={() => {}}
            style={styles.flexOne}
          />
        </View>

        <CategoryCard
          title={isAr ? 'أجهزة اللابتوب والأعمال' : 'Laptops & Workstations'}
          subtitle={isAr ? '48 منتج متوفر' : '48 products available'}
          icon={Laptop}
          variant="row"
          onPress={() => {}}
        />

        <View style={[styles.gridRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <BrandCard
            name="Sony"
            subtitle={isAr ? 'صوتيات' : 'Audio'}
            variant="text"
            onPress={() => {}}
            style={styles.flexOne}
          />
          <BrandCard
            name="Z Line Store"
            subtitle={isAr ? 'إكسسوارات' : 'Accessories'}
            variant="icon"
            onPress={() => {}}
            style={styles.flexOne}
          />
        </View>
      </PlaygroundGroup>

      <PlaygroundGroup label="CouponCard">
        <CouponCard
          code="ZLINE15"
          description={
            isAr ? 'خصم 15% على الطلبات فوق 2,000 ج.م.' : 'Get 15% off orders above 2,000 EGP.'
          }
          variant="compact"
          state={couponState === 'copied' ? 'copied' : 'default'}
          copyLabel={isAr ? 'نسخ' : 'Copy'}
          copiedLabel={isAr ? 'تم النسخ' : 'Copied'}
          onCopy={() => {
            setCouponState('copied');
            handleToast(isAr ? 'تم نسخ الكود ZLINE15' : 'Copied ZLINE15');
          }}
        />
        <CouponCard
          code="SAVE500"
          discountLabel={isAr ? 'وفر 500 ج.م' : 'SAVE 500 EGP'}
          description={
            isAr
              ? 'خصم فوري على الهواتف الرائدة لفترة محدودة.'
              : 'Instant discount on flagship smartphones for a limited time.'
          }
          expiresSoon
          expiresSoonLabel={isAr ? 'ينتهي قريباً' : 'Expires soon'}
          variant="full"
          state={couponState}
          copyLabel={isAr ? 'نسخ الكود' : 'Copy code'}
          copiedLabel={isAr ? 'تم النسخ' : 'Copied'}
          applyLabel={isAr ? 'تطبيق على السلة' : 'Apply to cart'}
          appliedLabel={isAr ? 'تم التطبيق' : 'Applied'}
          onCopy={() => setCouponState('copied')}
          onApply={() => setCouponState('applied')}
        />
      </PlaygroundGroup>

      <PlaygroundGroup label="CartItem">
        <CartItem
          title={isAr ? 'هاتف Nothing Phone (2a)' : 'Nothing Phone (2a)'}
          variantLabel={isAr ? 'أسود · 256 جيجابايت' : 'Obsidian · 256 GB'}
          price={14999}
          originalPrice={16499}
          quantity={cartQty1}
          maxQuantity={5}
          priceChangedMessage={isAr ? 'تغير السعر منذ الإضافة للسلة' : 'Price updated since added'}
          onQuantityChange={setCartQty1}
          onRemove={() => handleToast(isAr ? 'تم حذف المنتج' : 'Item removed')}
        />
        <CartItem
          title={isAr ? 'شاحن GaN بقوة 65 واط' : 'Anker GaN 65W Charger'}
          variantLabel={isAr ? 'أبيض' : 'White'}
          price={1299}
          quantity={cartQty2}
          maxQuantity={3}
          stockErrorMessage={
            isAr ? 'متوفر 3 قطع فقط في المخزون' : 'Only 3 left in stock. Please reduce quantity.'
          }
          onQuantityChange={setCartQty2}
          onRemove={() => handleToast(isAr ? 'تم حذف المنتج' : 'Item removed')}
        />
      </PlaygroundGroup>

      <PlaygroundGroup label="AddressCard">
        <AddressCard
          mode="manage"
          label={isAr ? 'المنزل' : 'Home'}
          phone="+20 100 555 0199"
          addressLine={isAr ? '14 شارع التحرير، الدقي، الجيزة' : '14 El-Tahrir St, Dokki, Giza'}
          isDefault
          defaultLabel={isAr ? 'افتراضي' : 'Default'}
          editLabel={isAr ? 'تعديل' : 'Edit'}
          deleteLabel={isAr ? 'حذف' : 'Delete'}
          onEdit={() => {}}
          onDelete={() => {}}
        />
        <AddressCard
          mode="selectable"
          label={isAr ? 'المكتب' : 'Office'}
          phone="+20 122 555 0144"
          addressLine={isAr ? 'القرية الذكية، مبنى B4، الجيزة' : 'Smart Village, Building B4, Giza'}
          selected={selectedAddress === 'office'}
          onSelect={() => setSelectedAddress('office')}
        />
        <AddressCard
          mode="selectable"
          label={isAr ? 'المنزل (اختيار)' : 'Home (Selectable)'}
          addressLine={isAr ? '14 شارع التحرير، الدقي، الجيزة' : '14 El-Tahrir St, Dokki, Giza'}
          selected={selectedAddress === 'home'}
          onSelect={() => setSelectedAddress('home')}
        />
        <AddressCard
          mode="snapshot"
          eyebrow={isAr ? 'عنوان الشحن' : 'Shipping address'}
          label={isAr ? 'المنزل' : 'Home'}
          phone="+20 100 555 0199"
          addressLine={isAr ? '14 شارع التحرير، الدقي، الجيزة' : '14 El-Tahrir St, Dokki, Giza'}
        />
      </PlaygroundGroup>

      <PlaygroundGroup label="OrderCard · OrderSummaryCard · ReviewCard">
        <OrderCard
          orderNumber="#VE-2026-0481"
          date={isAr ? '26 ديسمبر 2026' : 'Dec 26, 2026'}
          paymentLabel={isAr ? 'الدفع عند الاستلام' : 'Cash on delivery'}
          statusLabel={isAr ? 'قيد التجهيز' : 'Pending'}
          statusTone="warning"
          itemTitle={isAr ? 'هاتف Nothing Phone (2a)' : 'Nothing Phone (2a)'}
          itemMeta={isAr ? 'الكمية: 1 · أسود' : 'Qty: 1 · Obsidian'}
          extraItemsCount={1}
          extraItemsLabel={isAr ? '+1 منتج إضافي' : '+1 more item'}
          total={16298}
          totalLabel={isAr ? 'الإجمالي' : 'Total'}
          canCancel
          cancelLabel={isAr ? 'إلغاء الطلب' : 'Cancel order'}
          onCancel={() => handleToast(isAr ? 'تم فتح تأكيد الإلغاء' : 'Cancel requested')}
        />
        <OrderCard
          orderNumber="#VE-2026-0399"
          date={isAr ? '12 ديسمبر 2026' : 'Dec 12, 2026'}
          statusLabel={isAr ? 'تم التوصيل' : 'Delivered'}
          statusTone="success"
          paymentStatusLabel={isAr ? 'مدفوع' : 'Paid'}
          paymentStatusTone="info"
          itemTitle={isAr ? 'سماعات Sony WH-1000XM5' : 'Sony WH-1000XM5'}
          itemMeta={isAr ? 'الكمية: 1 · فضي' : 'Qty: 1 · Silver'}
          total={14200}
          totalLabel={isAr ? 'الإجمالي' : 'Total'}
        />

        <OrderSummaryCard
          title={isAr ? 'ملخص الطلب' : 'Order summary'}
          rows={[
            {
              label: isAr ? 'المجموع الفرعي' : 'Subtotal',
              value: formatCurrency(16298, 'EGP', language),
            },
            {
              label: isAr ? 'الخصم (ZLINE15)' : 'Discount (ZLINE15)',
              value: `-${formatCurrency(500, 'EGP', language)}`,
              tone: 'success',
            },
            {
              label: isAr ? 'الشحن' : 'Shipping',
              value: isAr ? 'مجاني' : 'Free',
              tone: 'success',
            },
          ]}
          totalLabel={isAr ? 'الإجمالي المستحق' : 'Total'}
          totalValue={formatCurrency(15798, 'EGP', language)}
        />

        <ReviewCard
          authorName={isAr ? 'سارة محمد' : 'Sara Mohamed'}
          date={isAr ? 'قبل يومين' : '2 days ago'}
          rating={5}
          body={
            isAr
              ? 'جودة الصوت ممتازة والتوصيل كان سريعاً جداً والتغليف محكم.'
              : 'Crystal clear sound, super fast shipping, and secure packaging.'
          }
        />
        <ReviewCard
          authorName={isAr ? 'عمر عادل' : 'Omar Adel'}
          date={isAr ? '18 ديسمبر 2026' : 'Dec 18, 2026'}
          rating={4}
          body={
            isAr
              ? 'أداء البطارية رائعة والشاشة سلسة للغاية.'
              : 'Battery easily lasts a full day and the display feels very smooth.'
          }
          editable
          editLabel={isAr ? 'تعديل' : 'Edit'}
          deleteLabel={isAr ? 'حذف' : 'Delete'}
          onEdit={() => {}}
          onDelete={() => {}}
        />
      </PlaygroundGroup>
    </PlaygroundSection>
  );
}

const styles = StyleSheet.create({
  wrapRow: {
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  gridRow: {
    alignItems: 'stretch',
  },
  gridItem: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
});
