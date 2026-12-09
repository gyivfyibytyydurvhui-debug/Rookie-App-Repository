import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Button, Callout, Card, Field, Header, Row, Screen, T } from '../../src/components/ui';
import { FREE_GROUP_LIMIT, START_BALANCE, uid, useStore } from '../../src/store/store';
import { colors } from '../../src/theme';

export default function NewGroup() {
  const { state, dispatch } = useStore();
  const [name, setName] = useState('');
  const [members, setMembers] = useState<string[]>(['', '', '']);
  const atLimit = !state.isPro && state.groups.length >= FREE_GROUP_LIMIT;
  const valid = name.trim().length > 1 && members.filter((m) => m.trim()).length >= 3;

  const create = () => {
    const ms = members.filter((m) => m.trim()).map((m) => ({ id: uid(), name: m.trim() }));
    const id = uid();
    dispatch({
      type: 'saveGroup',
      group: { id, name: name.trim(), members: ms, createdAt: Date.now(), balance: START_BALANCE, ideas: [], devilIndex: 0, activeWeeks: [] },
    });
    router.replace(`/group/${id}`);
  };

  if (atLimit)
    return (
      <Screen footer={<Button label="See Pro" onPress={() => router.replace('/paywall')} />}>
        <Header label="New group" />
        <T v="h1">One group is free</T>
        <T v="body" color={colors.muted}>Pro unlocks unlimited groups for your club and friends.</T>
      </Screen>
    );

  return (
    <Screen footer={<Button label="Create group" onPress={create} disabled={!valid} />}>
      <Header label="New group" />
      <T v="h1">Who decides together?</T>
      <Field label="Group name" value={name} onChangeText={setName} placeholder="Uni Finance Club" />
      <Card style={{ gap: 10 }}>
        <T v="title">Members (at least 3)</T>
        {members.map((m, i) => (
          <Row key={i}>
            <View style={{ flex: 1 }}>
              <Field label={`Member ${i + 1}`} value={m} onChangeText={(t) => setMembers(members.map((x, k) => (k === i ? t : x)))} placeholder={i === 0 ? 'Your name' : 'Name'} />
            </View>
            {members.length > 3 ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove member ${i + 1}`} onPress={() => setMembers(members.filter((_, k) => k !== i))} style={{ width: 44, height: 44, marginTop: 22, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name="x" size={18} color={colors.muted} />
              </Pressable>
            ) : null}
          </Row>
        ))}
        {members.length < 12 ? <Button variant="secondary" label="Add member" icon="plus" onPress={() => setMembers([...members, ''])} /> : null}
      </Card>
      <Callout icon="smartphone">
        In this version the group meets around one phone and passes it for private votes. Invite links for separate phones
        arrive with accounts.
      </Callout>
      <T v="caption" color={colors.muted}>{`Each group starts with ${START_BALANCE} in paper money. Paper trading only.`}</T>
    </Screen>
  );
}
