import { useRouter } from 'expo-router';
import { Linking } from 'react-native';

import { InfoPage, type InfoSection } from '@/screens/InfoPage';
import { hasSupportEmail, SUPPORT_EMAIL, supportMailto } from '@/support';

/**
 * Help, at gridwise.expo.app/support: the support URL on the App Store and Google Play listings.
 * Answers the questions people are most likely to have, then says how to reach a person.
 */
export default function SupportScreen() {
  const router = useRouter();
  const email = hasSupportEmail();

  const sections: InfoSection[] = [
    {
      heading: 'Common questions',
      faq: [
        { q: 'Where is my progress kept?', a: 'On your phone, from the first lesson. If you sign in (Profile → Save your progress), a copy is also kept with your account, so it survives a new phone or a reinstall and appears on any phone you sign in on.' },
        { q: 'My sign-in email has not arrived.', a: 'It can take a minute. Check your spam or junk folder and that the address is typed right, then tap “Send another email”. Open the link in the email on the same phone, or type the 6-digit code if the email has one.' },
        { q: 'I signed in on a new phone and my progress is missing.', a: 'Tap “Sync now” on the Account screen (Profile → your email address), and check it is the same account you used before. Progress from two phones is joined together, never overwritten.' },
        { q: 'Can I start again?', a: 'Yes. “Start over from the beginning” at the bottom of the Profile screen clears every lesson, your XP, your streak and your badges.' },
        { q: 'Shortcuts show Ctrl, but I use a Mac.', a: 'Choose Mac under My computer on the Profile screen, and every shortcut is shown with Cmd.' },
        { q: 'Where are sound, look and theme?', a: 'Sound and vibration, the light or dark look, your world and its theme, and the lesson transitions are all on the Profile screen.' },
      ],
    },
    {
      heading: 'Your account and your data',
      body: ['Accounts are optional. You can delete yours, and everything saved with it, at any time.'],
      actions: [
        { label: 'How to delete your account', onPress: () => router.push('/delete-account'), testID: 'support-delete' },
        { label: 'Privacy policy', kind: 'quiet', onPress: () => router.push('/privacy'), testID: 'support-privacy' },
      ],
    },
    {
      heading: 'Still stuck?',
      body: email
        ? [
            `Email ${SUPPORT_EMAIL} and a person will answer, usually within two working days. Say which phone you use and, if a lesson is involved, which one. A screenshot helps.`,
          ]
        : ['A support email address is on its way. Until then, the answers above cover the most common questions.'],
      actions: email ? [{ label: 'Email support', kind: 'primary', onPress: () => void Linking.openURL(supportMailto('Gridwise help')), testID: 'support-email' }] : undefined,
    },
  ];

  return <InfoPage testID="support" title="Help and support" subtitle="Gridwise teaches spreadsheets one small lesson at a time." sections={sections} closeLabel="Close help" />;
}
