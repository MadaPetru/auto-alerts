import { StyleSheet, Text, View } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Card, Screen, Subtitle, Title } from '@/components/ui';
import { getLegalDoc, type LegalKind } from '@/content/legal';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, spacing } from '@/lib/theme';

export function LegalDocument({ kind }: { kind: LegalKind }) {
  const { locale } = useLocale();
  const doc = getLegalDoc(locale, kind);

  return (
    <Screen>
      <HeaderBar />
      <Title>{doc.title}</Title>
      <Subtitle>{doc.updated}</Subtitle>
      <Subtitle>{doc.intro}</Subtitle>
      {doc.sections.map((section) => (
        <Card key={section.heading}>
          <Text style={styles.heading}>{section.heading}</Text>
          {section.body.map((paragraph) => (
            <Text key={paragraph} style={styles.body}>
              {paragraph}
            </Text>
          ))}
        </Card>
      ))}
      <View style={styles.spacer} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 18, fontWeight: '800', color: colors.ink },
  body: { color: colors.inkMuted, fontSize: 16, lineHeight: 24 },
  spacer: { height: spacing.md },
});
