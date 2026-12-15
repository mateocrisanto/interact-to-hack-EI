import type { PropsWithChildren } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { theme } from '../theme';
import { NoobyMascot } from './NoobyMascot';

type ScreenFrameProps = PropsWithChildren<{
  title: string;
  showProfile?: boolean;
}>;

export function ScreenFrame({ title, showProfile = true, children }: ScreenFrameProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.screen}>
        <Image
          accessibilityElementsHidden
          importantForAccessibility="no"
          resizeMode="contain"
          source={require('../../assets/brand/cursor-original.png')}
          style={styles.decorCursor}
        />
        <View style={styles.header}>
          <Image
            accessibilityLabel="Logo de Interact2Hack"
            resizeMode="contain"
            source={require('../../assets/brand/logo-i2h-v2.png')}
            style={styles.headerLogo}
          />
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
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
          <View style={styles.brandFooter}>
            <Image
              accessibilityLabel="Universidad San Francisco de Quito"
              resizeMode="contain"
              source={require('../../assets/brand/iconosusfq.png')}
              style={styles.footerLogo}
            />
            <Text style={styles.footerText}>INTERACT2HACK · USFQ</Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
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
  loading = false,
}: {
  title: string;
  message: string;
  error?: boolean;
  loading?: boolean;
}) {
  return (
    <Card error={error}>
      {loading ? <NoobyMascot size={72} variant="loading" /> : null}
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
  decorCursor: {
    position: 'absolute',
    top: 42,
    right: -28,
    width: 116,
    height: 116,
    opacity: 0.1,
    transform: [{ rotate: '-12deg' }],
  },
  header: {
    minHeight: 64,
    paddingHorizontal: theme.spacing.l,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.m,
  },
  headerLogo: {
    width: 76,
    height: 44,
  },
  title: {
    flex: 1,
    color: theme.colors.text,
    fontFamily: theme.typography.display,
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
    fontFamily: theme.typography.body,
    fontSize: 13,
  },
  content: {
    paddingHorizontal: theme.spacing.l,
    paddingBottom: theme.spacing.xxl,
    gap: theme.spacing.m,
  },
  brandFooter: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.m,
    marginTop: theme.spacing.l,
    paddingTop: theme.spacing.l,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  footerLogo: {
    width: 96,
    height: 44,
  },
  footerText: {
    color: theme.colors.muted,
    fontFamily: theme.typography.label,
    fontSize: 11,
    letterSpacing: 1,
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
    fontFamily: theme.typography.body,
    fontSize: 16,
  },
  secondaryButtonText: {
    color: theme.colors.text,
    fontFamily: theme.typography.body,
    fontSize: 16,
  },
  field: {
    gap: theme.spacing.xs,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontFamily: theme.typography.label,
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
    fontFamily: theme.typography.body,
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
    fontFamily: theme.typography.display,
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    color: theme.colors.text,
    fontFamily: theme.typography.body,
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
    fontFamily: theme.typography.label,
    fontSize: 12,
    lineHeight: 16,
  },
});
