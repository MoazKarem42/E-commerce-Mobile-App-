import { Banknote, CreditCard, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import { View } from 'react-native';

import {
  AppCheckbox,
  AppInput,
  AppRadio,
  AppSwitch,
  AppTextArea,
  PasswordInput,
  PhoneInput,
  SearchInput,
  SegmentedControl,
  ValidationMessage,
} from '@/components/forms';
import { AppSurface } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { PlaygroundGroup, PlaygroundSection } from './PlaygroundSection';

type PaymentMethod = 'cod' | 'card';
type SortMode = 'popular' | 'priceAsc' | 'newest';

export function FormsSection() {
  const { theme } = useAppTheme();
  const { language } = useDirection();
  const isAr = language === 'ar';

  const [email, setEmail] = useState('');
  const [filledName, setFilledName] = useState(isAr ? 'عمر عادل' : 'Omar Adel');
  const [password, setPassword] = useState('ZLine#2026');
  const [searchQuery, setSearchQuery] = useState('Pixel 9');
  const [phone, setPhone] = useState('+20 100 555 0199');
  const [notes, setNotes] = useState(
    isAr ? 'التوصيل بعد الساعة 5 مساءً.' : 'Please deliver after 5 PM.',
  );
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [subscribeDeals, setSubscribeDeals] = useState(false);
  const [inlineRadio, setInlineRadio] = useState<'a' | 'b'>('a');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [sortMode, setSortMode] = useState<SortMode>('popular');

  return (
    <PlaygroundSection
      title={isAr ? 'النماذج والاختيار (Forms)' : 'Forms & Selection'}
      subtitle={
        isAr
          ? 'حقول الإدخال والتحقق والاختيار المتعدد والأزرار التبديلية.'
          : 'Inputs, validation feedback, checkboxes, radios, switches, and segmented controls.'
      }
    >
      <PlaygroundGroup label="AppInput">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <AppInput
            label={isAr ? 'البريد الإلكتروني (افتراضي / نشط)' : 'Email (Default / Focus)'}
            placeholder={isAr ? 'name@zlinestore.com' : 'name@zlinestore.com'}
            value={email}
            onChangeText={setEmail}
            startIcon={Mail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <AppInput
            label={isAr ? 'الاسم الكامل (مملوء)' : 'Full name (Filled)'}
            value={filledName}
            onChangeText={setFilledName}
          />
          <View style={{ gap: theme.spacing.xs }}>
            <AppInput
              label={isAr ? 'رمز الخصم (خطأ)' : 'Promo code (Error)'}
              value="INVALID20"
              error={
                isAr ? 'رمز الخصم غير صالح أو منتهي الصلاحية.' : 'Promo code is invalid or expired.'
              }
            />
            <ValidationMessage
              tone="success"
              message={isAr ? 'تم التحقق من رقم الهاتف.' : 'Phone number verified.'}
            />
          </View>
          <AppInput
            label={isAr ? 'حقل معطل' : 'Disabled field'}
            value={isAr ? 'غير متاح حالياً' : 'Currently unavailable'}
            disabled
          />
          <AppInput
            label={isAr ? 'رقم الطلب (للقراءة فقط)' : 'Order reference (Read-only)'}
            value="VE-2026-00481"
            readOnly
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="PasswordInput · SearchInput · PhoneInput · AppTextArea">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <PasswordInput
            label={isAr ? 'كلمة المرور' : 'Password'}
            value={password}
            onChangeText={setPassword}
          />
          <SearchInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery('')}
            placeholder={isAr ? 'ابحث عن هواتف أو سماعات...' : 'Search phones, earbuds...'}
          />
          <PhoneInput
            label={isAr ? 'رقم الهاتف' : 'Phone number'}
            value={phone}
            onChangeText={setPhone}
          />
          <AppTextArea
            label={isAr ? 'ملاحظات التوصيل' : 'Delivery instructions'}
            value={notes}
            onChangeText={setNotes}
            maxLength={120}
            showCounter
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="AppCheckbox · AppSwitch">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.sm }}>
          <AppCheckbox
            checked={agreeTerms}
            onChange={setAgreeTerms}
            label={isAr ? 'أوافق على الشروط والأحكام' : 'I agree to the terms & conditions'}
            description={
              isAr ? 'يشمل سياسة الإرجاع خلال 14 يوماً.' : 'Includes 14-day easy returns policy.'
            }
          />
          <AppSwitch
            value={subscribeDeals}
            onValueChange={setSubscribeDeals}
            label={isAr ? 'إشعارات العروض اليومية' : 'Flash deal alerts'}
            description={
              isAr
                ? 'استلم تنبيهاً فورياً عند توفر خصومات.'
                : 'Get notified when featured tech drops.'
            }
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="AppRadio">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.sm }}>
          <View style={{ gap: theme.spacing.xs }}>
            <AppRadio
              selected={inlineRadio === 'a'}
              onSelect={() => setInlineRadio('a')}
              label={isAr ? 'توصيل قياسي (مجاني)' : 'Standard delivery (Free)'}
            />
            <AppRadio
              selected={inlineRadio === 'b'}
              onSelect={() => setInlineRadio('b')}
              label={isAr ? 'توصيل سريع (نفس اليوم)' : 'Express delivery (Same day)'}
            />
          </View>

          <AppRadio
            variant="card"
            selected={paymentMethod === 'cod'}
            onSelect={() => setPaymentMethod('cod')}
            label={isAr ? 'الدفع عند الاستلام' : 'Cash on delivery'}
            description={
              isAr ? 'ادفع نقداً عند وصول الطلب.' : 'Pay in cash when your order arrives.'
            }
            leadingIcon={
              <Banknote size={theme.sizing.iconSize.lg} color={theme.colors.accentText} />
            }
          />

          <AppRadio
            variant="card"
            disabled
            selected={paymentMethod === 'card'}
            onSelect={() => setPaymentMethod('card')}
            label={isAr ? 'بطاقة ائتمان / خصم' : 'Credit / Debit card'}
            description={
              isAr ? 'سيتم تفعيل الدفع الإلكتروني قريباً.' : 'Online card gateway coming soon.'
            }
            badgeLabel={isAr ? 'غير متاح' : 'Unavailable'}
            leadingIcon={
              <CreditCard size={theme.sizing.iconSize.lg} color={theme.colors.textDisabled} />
            }
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="SegmentedControl">
        <SegmentedControl
          value={sortMode}
          onChange={setSortMode}
          options={[
            { value: 'popular', label: isAr ? 'الأكثر طلباً' : 'Popular' },
            { value: 'priceAsc', label: isAr ? 'الأقل سعراً' : 'Price ↑' },
            { value: 'newest', label: isAr ? 'الأحدث' : 'Newest' },
          ]}
        />
      </PlaygroundGroup>
    </PlaygroundSection>
  );
}
