import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { colors, radius } from '../lib/theme';
import { LANGUAGES, useT } from '../lib/i18n';
import { P } from './ui';

export function LanguagePicker({ compact }: { compact?: boolean }) {
  const { lang, setLang, t } = useT();
  return (
    <View style={{ marginBottom: compact ? 16 : 0 }}>
      {!compact && <P bold style={{ marginBottom: 8 }}>{t('common.language')}</P>}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {LANGUAGES.map((l) => {
          const active = lang === l.code;
          return (
            <Pressable
              key={l.code}
              onPress={() => setLang(l.code)}
              style={{
                flex: 1,
                paddingVertical: compact ? 6 : 9,
                borderRadius: radius.sm,
                borderWidth: 1,
                borderColor: active ? colors.primary : colors.border,
                backgroundColor: active ? colors.primary : colors.surface,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: compact ? 12 : 13.5, fontWeight: '600', color: active ? '#fff' : colors.text }}>{l.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
