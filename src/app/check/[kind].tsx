import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useMemo, useState } from 'react';
import { pageMetadata } from '@/lib/seo';

import { Text } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Field, Heading, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useFeedback } from '@/contexts/FeedbackContext';
import { useLocale } from '@/contexts/LocaleContext';
import { api } from '@/lib/api';
import { OFFICIAL } from '@/lib/config';
import { parseIsoDate } from '@/lib/dates';
import { isValidRoPlate, isValidVin, normalizePlate, normalizeSerial, normalizeVin } from '@/lib/plates';
import { colors } from '@/lib/theme';
import type { DocumentKind } from '@/lib/types';

export function generateStaticParams() {
  return [{ kind: 'rca' }, { kind: 'rovinieta' }];
}

export function generateMetadata(_request: undefined, params: { kind?: string }): Metadata {
  const vignette = params.kind === 'rovinieta';
  return pageMetadata({
    title: vignette ? 'Verificare rovinietă | Auto Alerts' : 'Verificare RCA | Auto Alerts',
    description: vignette
      ? 'Pornește verificarea rovinietei și continuă pe portalul oficial eToll / CNAIR.'
      : 'Pornește verificarea RCA și continuă pe pagina oficială AIDA.',
    path: vignette ? '/check/rovinieta' : '/check/rca',
  });
}

export default function CheckScreen() {
  const { kind: rawKind } = useLocalSearchParams<{ kind: string }>();
  const kind: DocumentKind = rawKind === 'rovinieta' ? 'rovinieta' : 'rca';
  const { t } = useLocale();
  const { profile } = useAuth();
  const { notify, run } = useFeedback();
  const router = useRouter();
  const [plate, setPlate] = useState('');
  const [vin, setVin] = useState('');
  const [serial, setSerial] = useState('');
  const [step, setStep] = useState<'form' | 'handoff' | 'confirm'>('form');
  const [copied, setCopied] = useState(false);
  const [expiresOn, setExpiresOn] = useState('');
  const [insurer, setInsurer] = useState('');
  const [policySeries, setPolicySeries] = useState('');
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState<'copy' | 'open' | 'save' | null>(null);

  const officialUrl = OFFICIAL[kind];
  const copyText = useMemo(() => {
    const parts = [normalizePlate(plate)];
    if (vin) parts.push(normalizeVin(vin));
    if (serial) parts.push(normalizeSerial(serial));
    return parts.join(' ');
  }, [plate, vin, serial]);

  function validate() {
    const nextPlate = normalizePlate(plate);
    if (!isValidRoPlate(nextPlate)) return t('check.invalidPlate');
    if (kind === 'rovinieta' && !isValidVin(normalizeVin(vin))) return t('check.invalidVin');
    if (kind === 'rovinieta' && !normalizeSerial(serial)) return t('check.invalidSerial');
    return '';
  }

  async function start() {
    const message = validate();
    if (message) {
      setError(message);
      notify(message, 'error');
      return;
    }
    setError('');
    setStep('handoff');
  }

  async function copyDetails() {
    setBusy('copy');
    await run(
      t('common.pleaseWait'),
      async () => {
        await Clipboard.setStringAsync(copyText);
        setCopied(true);
        notify(t('feedback.copied'));
      },
      t('common.error'),
    );
    setBusy(null);
  }

  async function copyAndOpen() {
    setBusy('open');
    await run(
      t('common.pleaseWait'),
      async () => {
        await Clipboard.setStringAsync(copyText);
        setCopied(true);
        await api.recordHandoff(kind);
        await Linking.openURL(officialUrl);
        setStep('confirm');
        notify(t('feedback.copied'));
      },
      t('common.error'),
    );
    setBusy(null);
  }

  async function pickFile() {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'image/*'],
      copyToCacheDirectory: true,
    });
    if (!result.canceled) setFileName(result.assets[0]?.name ?? 'document');
  }

  async function save() {
    if (!profile) {
      router.push('/register');
      return;
    }
    if (!parseIsoDate(expiresOn)) {
      setError(t('check.expiresOn'));
      return;
    }
    setBusy('save');
    await run(
      t('common.saving'),
      async () => {
        await api.confirmDocument({
          kind,
          plate: normalizePlate(plate),
          vin: normalizeVin(vin),
          registrationSerial: normalizeSerial(serial),
          expiresOn,
          insurer,
          policySeries,
          fileName: fileName || undefined,
        });
        setSaved(true);
        setError('');
        notify(t('check.saved'));
      },
      t('common.error'),
    );
    setBusy(null);
  }

  return (
    <Screen>
      <HeaderBar />
      <Button label={t('common.back')} tone="ghost" onPress={() => router.back()} />
      <Title>{kind === 'rca' ? t('check.rcaTitle') : t('check.rovinietaTitle')}</Title>

      {step === 'form' ? (
        <Card>
          <Field
            label={t('check.plate')}
            hint={t('check.plateHint')}
            autoCapitalize="characters"
            value={plate}
            onChangeText={setPlate}
          />
          <Field
            label={`${t('check.vin')} (${kind === 'rca' ? t('common.optional') : t('common.required')})`}
            hint={t('check.vinHint')}
            autoCapitalize="characters"
            value={vin}
            onChangeText={setVin}
          />
          {kind === 'rovinieta' ? (
            <Field
              label={t('check.serial')}
              hint={t('check.serialHint')}
              autoCapitalize="characters"
              value={serial}
              onChangeText={setSerial}
            />
          ) : null}
          {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
          <Button label={t('check.start')} disabled={busy !== null} onPress={() => void start()} />
        </Card>
      ) : null}

      {step === 'handoff' || step === 'confirm' ? (
        <Card>
          <Heading>{t('check.handoffTitle')}</Heading>
          <Subtitle>{kind === 'rca' ? t('check.handoffBodyRca') : t('check.handoffBodyRovinieta')}</Subtitle>
          <Text>{t('check.stepCopy')}</Text>
          <Text>{t('check.stepOpen')}</Text>
          <Text>{t('check.stepCaptcha')}</Text>
          <Text>{t('check.stepReturn')}</Text>
          <Button label={copied ? t('common.copied') : t('common.copy')} tone="ghost" loading={busy === 'copy'} disabled={busy !== null} onPress={() => void copyDetails()} />
          <Button label={t('common.openOfficial')} loading={busy === 'open'} disabled={busy !== null} onPress={() => void copyAndOpen()} />
          <Button label={t('check.alreadyChecked')} tone="ghost" onPress={() => setStep('confirm')} />
        </Card>
      ) : null}

      {step === 'confirm' ? (
        <Card>
          <Heading>{t('check.confirmTitle')}</Heading>
          <Subtitle>{t('check.confirmHint')}</Subtitle>
          {profile ? (
            <>
              <Field label={t('check.expiresOn')} value={expiresOn} onChangeText={setExpiresOn} placeholder="2026-12-31" />
              {kind === 'rca' ? <Field label={t('check.insurer')} value={insurer} onChangeText={setInsurer} /> : null}
              <Field label={t('check.policySeries')} value={policySeries} onChangeText={setPolicySeries} />
              <Button label={fileName ? `${t('check.uploaded')}: ${fileName}` : t('check.upload')} tone="ghost" onPress={() => void pickFile()} />
              {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
              {saved ? <Text style={{ color: colors.success }}>{t('check.saved')}</Text> : null}
              <Button label={t('check.saveToGarage')} loading={busy === 'save'} disabled={busy !== null} onPress={() => void save()} />
            </>
          ) : (
            <>
              <Subtitle>{t('check.needAccount')}</Subtitle>
              <Button label={t('common.register')} onPress={() => router.push('/register')} />
              <Button label={t('common.login')} tone="ghost" onPress={() => router.push('/login')} />
            </>
          )}
        </Card>
      ) : null}
    </Screen>
  );
}
