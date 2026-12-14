import { ModulePlaceholder } from '@/components/module-placeholder';

export default function Food() {
  return <ModulePlaceholder module="MacroLens" title="Nutrition diary" description="Your food log and daily nutrition will appear here." shortcut={{ href: '/macrolens', label: 'Explore MacroLens food capture' }} />;
}
