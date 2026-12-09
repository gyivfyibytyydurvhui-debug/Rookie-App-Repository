import React from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import { useStore } from '../src/store/store';
import { colors } from '../src/theme';

// Guest mode: the app opens straight into the quiz, no login. Account creation is offered later.
export default function Index() {
  const { state } = useStore();
  if (!state.hydrated) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  return <Redirect href={state.assessmentDone ? '/(tabs)' : '/welcome'} />;
}
