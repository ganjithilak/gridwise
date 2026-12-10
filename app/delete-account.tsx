import { useRouter } from 'expo-router';
import { Linking } from 'react-native';

import { InfoPage, type InfoSection } from '@/screens/InfoPage';
import { hasSupportEmail, SUPPORT_EMAIL, supportMailto } from '@/support';

/**
 * How to delete a Gridwise account, at gridwise.expo.app/delete-account: the account deletion URL
 * Google Play asks for. Google wants it to name the app, give the steps, and say what is deleted and
 * what is kept. Keep it in step with delete_my_account() (supabase/migrations) and app/privacy.tsx.
 */
export default function DeleteAccountScreen() {
  const router = useRouter();
  const email = hasSupportEmail();

  const sections: InfoSection[] = [
    {
      heading: 'In the app',
      body: ['The quickest way. It takes effect straight away.'],
      steps: [
        'Open Gridwise and go to the Profile screen.',
        'Tap the panel with your email address on it. The Account screen opens.',
        'Tap “Delete my account”, then “Delete it”.',
      ],
    },
    {
      heading: 'On the web, without the app',
      body: ['If Gridwise is no longer on your phone, use the web version instead. It is the same app, in your browser.'],
      steps: [
        'Open gridwise.expo.app/account.',
        'Sign in the same way as before: email, Apple or Google.',
        'Tap “Delete my account”, then “Delete it”.',
      ],
      actions: [{ label: 'Open my account', kind: 'primary', onPress: () => router.push('/account'), testID: 'delete-open-account' }],
    },
    ...(email
      ? [
          {
            heading: 'By email',
            body: [
              `Email ${SUPPORT_EMAIL} from the address you signed in with and ask for your account to be deleted. If you signed in with Apple or Google, say which. We delete it within 7 days and reply to confirm.`,
            ],
            actions: [{ label: 'Email a deletion request', kind: 'secondary' as const, onPress: () => void Linking.openURL(supportMailto('Delete my Gridwise account')), testID: 'delete-email' }],
          },
        ]
      : []),
    {
      heading: 'What is deleted',
      body: [
        'Your account and the email address it holds.',
        'The copy of your progress saved with it: lessons finished, scores, XP, streak, badges, game results, your name and your settings.',
        'Both are removed from our database at once and cannot be brought back.',
      ],
    },
    {
      heading: 'What is kept',
      body: [
        'Short usage notes the app sent while you used it (for example, “lesson started” with the score and time taken). They are kept to see which lessons work, but the link to your account is removed, so they no longer say who you are. They never held your name, email or answers.',
        'Progress on your own phone stays there until you delete the app or tap “Start over from the beginning” on the Profile screen.',
      ],
    },
    {
      heading: 'No account?',
      body: ['If you never signed in, Gridwise holds nothing about you except anonymous usage notes. Deleting the app removes everything on your phone.'],
      actions: [{ label: 'Privacy policy', kind: 'quiet', onPress: () => router.push('/privacy'), testID: 'delete-privacy' }],
    },
  ];

  return (
    <InfoPage
      testID="delete-account-page"
      title="Delete your account"
      subtitle="Accounts in Gridwise are optional and only keep your progress in sync. You can delete yours at any time."
      sections={sections}
      closeLabel="Close"
    />
  );
}
