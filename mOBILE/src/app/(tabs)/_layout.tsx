import { Tabs, TabList, TabSlot, TabTrigger } from 'expo-router/ui';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabButton } from '@/components/navigation/tab-button';
import { colors, layout, space } from '@/theme/tokens';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      options={{ backBehavior: 'history' }}
      style={styles.tabs}
    >
      <TabSlot style={styles.slot} />

      <TabList
        style={[
          styles.bar,
          {
            paddingLeft: space.lg + insets.left,
            paddingRight: space.lg + insets.right,
            paddingBottom: Math.max(insets.bottom, space.page),
          },
        ]}
      >
        <TabTrigger name="home" href="/" asChild>
          <TabButton
            label="Home"
            icon="home"
            accessibilityLabel="Home"
          />
        </TabTrigger>

        <TabTrigger name="train" href="/gymiq" asChild>
          <TabButton
            label="Train"
            icon="dumbbell"
            accessibilityLabel="Train, GymIQ"
          />
        </TabTrigger>

        <TabTrigger name="food" href="/food" asChild>
          <TabButton
            label="Food"
            icon="utensils"
            accessibilityLabel="Food, MacroLens nutrition diary"
          />
        </TabTrigger>

        <TabTrigger name="progress" href="/progress" asChild>
          <TabButton
            label="Progress"
            icon="chart"
            accessibilityLabel="Progress"
          />
        </TabTrigger>

        <TabTrigger name="ai" href="/assistant" asChild>
          <TabButton
            label="AI"
            icon="chatTab"
            accessibilityLabel="AI Assistant"
          />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flex: 1,
    backgroundColor: colors.ink,
  },

  slot: {
    flex: 1,
  },

  bar: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    paddingTop: space.md,
    alignItems: 'stretch',
  },
});