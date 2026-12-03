import type { PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { theme } from '../theme';
import type { ContentStatus } from '../providers/EventContentProvider';

type ScreenFrameProps = PropsWithChildren<{
  title: string;
  status: ContentStatus['mode'] | 'local';
  showProfile?: boolean;
}>;

export function ScreenFrame({ title, status, showProfile = true, children }: ScreenFrameProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {showProfile ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir perfil"
              onPress={() => router.push('/perfil')}
              style={styles.profileButton}
            >
              <Text style={styles.profileButtonText}>Perfil</Text>
            </Pressable>
          ) : null}
        </View>
        <StatusBanner mode={status} />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export function StatusBanner({ mode }: { mode: ContentStatus['mode'] | 'local' }) {
  const label =
    mode === 'local'
      ? 'MAPA ESQUEMÁTICO · Ubicaciones relativas no verificadas.'
      : mode === 'demo'
        ? 'MODO DEMO · Contenido de muestra; no es información oficial.'
        : mode === 'connected'
          ? 'FIRESTORE · Contenido cargado desde el proyecto configurado.'
          : mode === 'error'
            ? 'ERROR · No se pudo cargar el contenido.'
            : 'CARGANDO · Consultando el contenido del evento.';

  const color =
    mode === 'error'
      ? theme.colors.error
      : mode === 'connected'
        ? theme.colors.lime
        : mode === 'local'
          ? theme.colors.purple
          : theme.colors.warning;
  return (
    <View accessibilityRole="alert" style={[styles.statusBanner, { borderColor: color }]}>
      <Text style={[styles.statusText, { color }]}>{label}</Text>
    </View>
  );
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' ? styles.primaryButton : styles.secondaryButton,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      <Text style={variant === 'primary' ? styles.primaryButtonText : styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline = false,
  secureTextEntry = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'email-address';
  multiline?: boolean;
  secureTextEntry?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
        keyboardType={keyboardType}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.muted}
        secureTextEntry={secureTextEntry}
        style={[styles.input, multiline && styles.multilineInput]}
        textAlignVertical={multiline ? 'top' : 'center'}
        value={value}
      />
    </View>
  );
}

export function Card({
  children,
  accent = false,
  error = false,
}: PropsWithChildren<{ accent?: boolean; error?: boolean }>) {
  return <View style={[styles.card, accent && styles.accentCard, error && styles.errorCard]}>{children}</View>;
}

export function Heading({ children }: PropsWithChildren) {
  return <Text style={styles.heading}>{children}</Text>;
}

export function Body({ children, muted = false }: PropsWithChildren<{ muted?: boolean }>) {
  return <Text style={[styles.body, muted && styles.muted]}>{children}</Text>;
}

export function Label({ children, tone = 'purple' }: PropsWithChildren<{ tone?: 'purple' | 'lime' | 'error' }>) {
  const color =
    tone === 'lime' ? theme.colors.lime : tone === 'error' ? theme.colors.error : theme.colors.purple;
  return (
    <Text style={[styles.label, { color, borderColor: color }]}>{children}</Text>
  );
}

export function StateMessage({
  title,
  message,
  error = false,
}: {
  title: string;
  message: string;
  error?: boolean;
}) {
  return (
    <Card error={error}>
      <Heading>{title}</Heading>
      <Body muted>{message}</Body>
    </Card>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    minHeight: 64,
    paddingHorizontal: theme.spacing.l,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.m,
  },
  title: {
    flex: 1,
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 28,
    lineHeight: 34,
  },
  profileButton: {
    minWidth: theme.touchTarget,
    minHeight: theme.touchTarget,
    paddingHorizontal: theme.spacing.m,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.control,
    borderWidth: 1,
    borderColor: theme.colors.purple,
  },
  profileButtonText: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 13,
  },
  statusBanner: {
    marginHorizontal: theme.spacing.l,
    marginBottom: theme.spacing.m,
    padding: theme.spacing.s,
    borderWidth: 1,
    borderRadius: theme.radius.control,
    backgroundColor: theme.colors.surface,
  },
  statusText: {
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 18,
  },
  content: {
    paddingHorizontal: theme.spacing.l,
    paddingBottom: theme.spacing.xxl,
    gap: theme.spacing.m,
  },
  button: {
    minHeight: theme.touchTarget,
    paddingHorizontal: theme.spacing.l,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.control,
    borderWidth: 1,
  },
  primaryButton: {
    backgroundColor: theme.colors.purple,
    borderColor: theme.colors.purple,
  },
  secondaryButton: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.purple,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  primaryButtonText: {
    color: theme.colors.surface,
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButtonText: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 16,
  },
  field: {
    gap: theme.spacing.xs,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 14,
  },
  input: {
    minHeight: theme.touchTarget,
    paddingHorizontal: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.muted,
    borderRadius: theme.radius.control,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 112,
    paddingVertical: theme.spacing.m,
  },
  card: {
    gap: theme.spacing.s,
    padding: theme.spacing.l,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
  },
  accentCard: {
    borderColor: theme.colors.lime,
  },
  errorCard: {
    borderColor: theme.colors.error,
  },
  heading: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    color: theme.colors.text,
    fontSize: 16,
    lineHeight: 24,
  },
  muted: {
    color: theme.colors.muted,
  },
  label: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    paddingHorizontal: theme.spacing.s,
    paddingVertical: theme.spacing.xs,
    borderWidth: 1,
    borderRadius: theme.radius.pill,
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 16,
  },
});
