import React from 'react';
import { router } from 'expo-router';
import { Button, Callout, Header, Screen, T } from '../src/components/ui';
import { colors } from '../src/theme';

// Account creation is asked for after the user has seen value (guest mode first).
// Supabase Auth is wired in the next build stage (docs/ROADMAP.md, weeks 5-8): anonymous sign-in
// at first open, upgraded here to email or Sign in with Apple without losing data.
export default function Account() {
  return (
    <Screen footer={<Button variant="secondary" label="Back" onPress={() => router.back()} />}>
      <Header label="Account" />
      <T v="h1">Save your progress</T>
      <T v="body" color={colors.muted}>
        With an account your scores, lessons and groups are kept safely and your club can join from their own phones with an
        invite link.
      </T>
      <Callout icon="tool">
        Accounts arrive in the next build stage. Until then everything is saved on this phone.
      </Callout>
    </Screen>
  );
}
