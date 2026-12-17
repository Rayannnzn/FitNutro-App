import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, space } from '@/theme/tokens';

export function Screen({ children, standalone = false }: PropsWithChildren<{ standalone?: boolean }>) {
  return (
    <SafeAreaView style={styles.safeArea} edges={standalone ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ink },
  scroll: { flexGrow: 1, paddingTop: space.lg, paddingBottom: space.page },
  content: {
    width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
    paddingHorizontal: space.page, gap: space.lg,
  },
});
