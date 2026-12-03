import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, Body, Field, Heading, Label } from '../components/ui';
import { theme } from '../theme';

export default function RegistrationPreviewScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [team, setTeam] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Label tone="lime">REGISTRO · VISTA DEMO</Label>
        <Text accessibilityRole="header" style={styles.title}>
          Antes de entrar
        </Text>
        <Body muted>
          El cliente aún no confirma quién puede registrarse ni qué datos solicitar. Estos campos son solo una
          muestra visual y no se guardan ni se envían.
        </Body>
        <Field label="Nombre (muestra)" onChangeText={setName} placeholder="Tu nombre" value={name} />
        <Field
          keyboardType="email-address"
          label="Correo (muestra)"
          onChangeText={setEmail}
          placeholder="tu@correo.com"
          value={email}
        />
        <Field label="Equipo (muestra)" onChangeText={setTeam} placeholder="Nombre del equipo" value={team} />
        <View style={styles.note}>
          <Heading>Sin persistencia</Heading>
          <Body muted>Los valores quedan en memoria mientras recorres la demo. No se conectan con Firebase.</Body>
        </View>
        <AppButton label="Continuar al prototipo" onPress={() => router.replace('/(tabs)/agenda')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.spacing.l,
    gap: theme.spacing.m,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.display,
    fontSize: 30,
    lineHeight: 36,
  },
  note: {
    padding: theme.spacing.m,
    gap: theme.spacing.s,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
  },
});
