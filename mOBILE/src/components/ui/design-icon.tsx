import { Image } from 'expo-image';

// Original, unmodified Figma SVGs. Keep each asset's exported dimensions.
const icons = {
  user: { source: require('../../../assets/figma/user.svg'), size: 24 },
  scan: { source: require('../../../assets/figma/scan.svg'), size: 24 },
  camera: { source: require('../../../assets/figma/camera.svg'), size: 24 },
  chat: { source: require('../../../assets/figma/chat.svg'), size: 24 },
  home: { source: require('../../../assets/figma/home.svg'), size: 22 },
  dumbbell: { source: require('../../../assets/figma/dumbbell.svg'), size: 22 },
  utensils: { source: require('../../../assets/figma/utensils.svg'), size: 22 },
  chart: { source: require('../../../assets/figma/chart.svg'), size: 22 },
  chatTab: { source: require('../../../assets/figma/chat-tab.svg'), size: 22 },
} as const;

export type DesignIconName = keyof typeof icons;

export function DesignIcon({ name, tintColor }: { name: DesignIconName; tintColor?: string }) {
  const icon = icons[name];
  return (
    <Image
      source={icon.source}
      style={{ width: icon.size, height: icon.size }}
      contentFit="contain"
      tintColor={tintColor}
      accessible={false}
    />
  );
}
