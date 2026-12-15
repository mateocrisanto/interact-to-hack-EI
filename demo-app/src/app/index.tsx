import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, Body, Label } from '../components/ui';
import { NoobyMascot } from '../components/NoobyMascot';
import { theme } from '../theme';

export default function SplashScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 560;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[styles.content, compact && styles.contentCompact]}
        showsVerticalScrollIndicator={false}
      >
        <Image
          accessibilityElementsHidden
          importantForAccessibility="no"
          resizeMode="contain"
          source={require('../../assets/brand/cursor-original.png')}
          style={styles.cursor}
        />
        <Image
          accessibilityLabel="Logo original de Interact2Hack"
          resizeMode="contain"
          source={require('../../assets/brand/logo-i2h-v2.png')}
          style={styles.logo}
        />
        <View style={[styles.hero, compact && styles.heroCompact]}>
          <View style={[styles.heroCopy, compact && styles.heroCopyCompact]}>
            <Text style={[styles.title, compact && styles.titleCompact]}>INTERACT2HACK</Text>
            <Text style={styles.date}>19 · 20 · 21 FEB 2027</Text>
            <Body muted>Campus Cumbayá · Universidad San Francisco de Quito</Body>
          </View>
          <NoobyMascot size={compact ? 112 : 148} />
        </View>
        <Label tone="lime">NOOBY · MASCOTA ORIGINAL</Label>
        <View style={styles.actions}>
          <AppButton label="Ver agenda" onPress={() => router.push('/(tabs)/agenda')} />
          <AppButton label="Acceso de participantes" onPress={() => router.push('/perfil')} />
          <AppButton
            label="Registrar un grupo"
            onPress={() => router.push('/registro')}
            variant="secondary"
          />
          <AppButton
            label="Acceso de administración"
            onPress={() => router.push('/admin' as Href)}
            variant="secondary"
          />
        </View>
        <View style={[styles.prizeCard, compact && styles.prizeCardCompact]}>
          <View style={styles.prizeCopy}>
            <Text style={styles.prizeLabel}>PREMIOS DEL EVENTO</Text>
            <Body muted>Construye, presenta y compite por reconocimientos.</Body>
          </View>
          <View style={[styles.prizeImages, compact && styles.prizeImagesCompact]}>
            <Image
              accessibilityLabel="Premio de primer lugar"
              resizeMode="contain"
              source={require('../../assets/brand/premio-1.png')}
              style={styles.prizeImage}
            />
            <Image
              accessibilityLabel="Premio de tercer lugar"
              resizeMode="contain"
              source={require('../../assets/brand/premio-3.png')}
              style={styles.prizeImage}
            />
          </View>
        </View>
        <View style={[styles.institutional, compact && styles.institutionalCompact]}>
          <Image
            accessibilityLabel="Universidad San Francisco de Quito"
            resizeMode="contain"
            source={require('../../assets/brand/iconosusfq.png')}
            style={styles.usfqLogo}
          />
          <Text style={styles.institutionalText}>USFQ · INTERACT2HACK</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    alignItems: 'center',
    gap: theme.spacing.l,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.l,
    paddingBottom: theme.spacing.xxl,
  },
  contentCompact: {
    paddingHorizontal: theme.spacing.s,
  },
  cursor: {
    position: 'absolute',
    top: 110,
    right: -22,
    width: 150,
    height: 150,
    opacity: 0.12,
    transform: [{ rotate: '-12deg' }],
  },
  logo: {
    width: '90%',
    maxWidth: 360,
    height: 128,
  },
  hero: {
    width: '100%',
    maxWidth: 760,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.l,
  },
  heroCopy: {
    flex: 1,
    gap: theme.spacing.s,
  },
  heroCopyCompact: {
    width: '100%',
    alignItems: 'center',
  },
  heroCompact: {
    flexDirection: 'column',
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.display,
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
  },
  titleCompact: {
    fontSize: 20,
    lineHeight: 26,
  },
  date: {
    color: theme.colors.lime,
    fontFamily: theme.typography.label,
    fontSize: 14,
    letterSpacing: 1.5,
  },
  actions: {
    width: '100%',
    maxWidth: 560,
    gap: theme.spacing.m,
  },
  prizeCard: {
    width: '100%',
    maxWidth: 760,
    minHeight: 150,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.m,
    padding: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
  },
  prizeCardCompact: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  prizeCopy: {
    flex: 1,
    gap: theme.spacing.s,
  },
  prizeLabel: {
    color: theme.colors.lime,
    fontFamily: theme.typography.display,
    fontSize: 18,
  },
  prizeImages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  prizeImagesCompact: {
    width: '100%',
  },
  prizeImage: {
    flexGrow: 1,
    flexBasis: 130,
    maxWidth: 150,
    height: 96,
  },
  institutional: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.m,
  },
  institutionalCompact: {
    flexWrap: 'wrap',
  },
  usfqLogo: {
    width: 112,
    height: 48,
  },
  institutionalText: {
    color: theme.colors.muted,
    fontFamily: theme.typography.label,
    fontSize: 11,
    letterSpacing: 1,
  },
});
