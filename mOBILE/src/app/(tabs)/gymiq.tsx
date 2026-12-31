import { AppText } from '@/components/ui/app-text';
import { LinkCard } from '@/components/ui/link-card';
import { Screen } from '@/components/ui/screen';
import { colors } from '@/theme/tokens';

const links = [
  { href: '/fitness-goal', title: 'Fitness goal', description: 'Choose what you are training for.' },
  { href: '/fitness-questions', title: 'Fitness questions', description: 'Your experience, equipment and available time.' },
  { href: '/exercise-suggestions', title: 'Exercise suggestions', description: 'Exercises that fit your goal and answers.' },
] as const;

export default function GymIQ() {
  return (
    <Screen>
      <AppText variant="caption" color={colors.lime}>GYMIQ</AppText>
      <AppText variant="title" accessibilityRole="header">TRAIN YOUR WAY</AppText>
      {links.map((link) => (
        <LinkCard key={link.href} href={link.href} label={`${link.title}. ${link.description}`}>
          <AppText variant="section">{link.title}</AppText>
          <AppText color={colors.mist}>{link.description}</AppText>
        </LinkCard>
      ))}
      <LinkCard href="/repwise-ai" label="Explore RepWise AI">
        <AppText color={colors.lime}>Explore RepWise AI</AppText>
      </LinkCard>
    </Screen>
  );
}
