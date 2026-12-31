import { router } from 'expo-router';
import type { PropsWithChildren, ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { usesSampleData } from '@/lib/gymiq';
import { colors, fonts, layout, radius, space } from '@/theme/tokens';

const errorColor = '#ff7777';

type Props = PropsWithChildren<{
  eyebrow: string;
  title: string;
  description: string;
  /** Filled bars out of two, as in Figma PID04 and PID05. */
  step?: 1 | 2;
  footer?: ReactNode;
}>;

export function FlowScreen({ eyebrow, title, description, step, footer, children }: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/gymiq'))}
              style={styles.back}
            >
              <AppText style={styles.backArrow}>←</AppText>
            </Pressable>
            <AppText variant="caption" color={colors.lime} style={styles.eyebrow}>{eyebrow}</AppText>
          </View>
          <AppText variant="title" accessibilityRole="header">{title}</AppText>
          <AppText color={colors.mist} style={styles.body}>{description}</AppText>
          {step && (
            <View style={styles.progress} accessible accessibilityLabel={`Step ${step} of 2`}>
              <View style={[styles.bar, styles.barFilled]} />
              <View style={[styles.bar, step === 2 && styles.barFilled]} />
            </View>
          )}
          {usesSampleData && (
            <AppText variant="caption" color={colors.mist}>Sample data · Nothing is saved to your account.</AppText>
          )}
          {children}
        </View>
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </SafeAreaView>
  );
}

export function PrimaryButton({ label, busy, onPress }: { label: string; busy?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || busy) && styles.dimmed]}
    >
      {busy ? <ActivityIndicator color={colors.ink} /> : <AppText color={colors.ink} style={styles.buttonText}>{label}</AppText>}
    </Pressable>
  );
}

export function ErrorText({ children }: { children: string }) {
  return <AppText color={errorColor} accessibilityRole="alert">{children}</AppText>;
}

export function LoadingState({ label }: { label: string }) {
  return (
    <View style={styles.state} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.lime} />
      <AppText color={colors.mist}>{label}</AppText>
    </View>
  );
}

export function MessageState({ title, message, action, onPress }: { title: string; message: string; action: string; onPress: () => void }) {
  return (
    <View style={styles.message} accessibilityLiveRegion="polite">
      <AppText variant="section">{title}</AppText>
      <AppText color={colors.mist} style={styles.body}>{message}</AppText>
      <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}>
        <AppText color={colors.lime} style={styles.body}>{action}</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ink },
  scroll: { flexGrow: 1, paddingTop: space.sm, paddingBottom: space.page },
  content: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', paddingHorizontal: space.page, gap: space.md },
  header: { flexDirection: 'row', alignItems: 'center' },
  back: { width: layout.minimumTouchTarget, height: layout.minimumTouchTarget, justifyContent: 'center' },
  backArrow: { fontSize: 22, lineHeight: 26 },
  eyebrow: { letterSpacing: 2, flexShrink: 1 },
  body: { fontSize: 15, lineHeight: 21 },
  progress: { flexDirection: 'row', gap: space.sm, marginVertical: space.xs },
  bar: { flex: 1, height: 4, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised },
  barFilled: { backgroundColor: colors.lime },
  footer: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', paddingHorizontal: space.page, paddingVertical: space.md, gap: space.sm },
  button: { minHeight: 52, borderRadius: radius.pill, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
  buttonText: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 20 },
  dimmed: { opacity: 0.6 },
  state: { alignItems: 'center', gap: space.lg, paddingVertical: space.page * 2 },
  message: { backgroundColor: colors.surface, borderRadius: radius.card, padding: space.xl, gap: space.sm },
  link: { minHeight: layout.minimumTouchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
});
