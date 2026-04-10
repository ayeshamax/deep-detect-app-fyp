import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../../constants/sizes';
import { useAuth } from '../../contexts/AuthContext';
import { DEV_TEMP_LOGIN } from '../../constants/devCredentials';
import { allowLocalBypassUI } from '../../constants/localAuth';
import { useThemeColors, useTheme } from '../../contexts/ThemeContext';
import { useResponsive } from '../../hooks/useResponsive';
import { FontFamily } from '../../constants/typography';
import BrandLogo from '../../components/BrandLogo';

const LoginScreen: React.FC = () => {
  const Colors = useThemeColors();
  const { toggleLightDark, resolved } = useTheme();
  const { gutter, isMobile } = useResponsive();
  const styles = useMemo(() => createStyles(Colors, gutter), [Colors, gutter]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();
  const { signIn, devQuickLogin, localBypassLogin } = useAuth();

  useEffect(() => {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      setEmail(DEV_TEMP_LOGIN.email);
      setPassword(DEV_TEMP_LOGIN.password);
    }
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      await signIn(email, password);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Login failed';
      Alert.alert('Login Failed', message);
    } finally {
      setLoading(false);
    }
  };

  const navigateToSignup = () => {
    navigation.navigate('Signup' as never);
  };

  const navigateToForgotPassword = () => {
    navigation.navigate('ForgotPassword' as never);
  };

  const handleDevQuickLogin = async () => {
    if (!devQuickLogin) return;
    try {
      setLoading(true);
      await devQuickLogin();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Dev login failed';
      Alert.alert('Dev login failed', message);
    } finally {
      setLoading(false);
    }
  };

  const handleLocalBypass = async () => {
    if (!localBypassLogin) return;
    try {
      setLoading(true);
      await localBypassLogin();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Local login failed';
      Alert.alert('Local preview', message);
    } finally {
      setLoading(false);
    }
  };

  const showBypass = allowLocalBypassUI() && localBypassLogin;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.themeRow}>
          <TouchableOpacity onPress={toggleLightDark} style={styles.themeToggle} accessibilityLabel="Toggle theme">
            <Ionicons
              name={resolved === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={22}
              color={Colors.verificationBlue}
            />
            <Text style={styles.themeToggleText}>{resolved === 'dark' ? 'Light' : 'Dark'} mode</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.header}>
          <BrandLogo size={isMobile ? 'lg' : 'xl'} layout="column" align="center" wordmarkVariant="full" />
          <Text style={styles.signInLine}>Sign in to continue</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={Sizes.iconSize} color={Colors.gray} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={Colors.gray}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={Sizes.iconSize} color={Colors.gray} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={Colors.gray}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
              <Ionicons
                name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                size={Sizes.iconSize}
                color={Colors.gray}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.loginButton, loading && styles.disabledButton]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.loginButtonText}>{loading ? 'Signing In...' : 'Sign In'}</Text>
          </TouchableOpacity>

          {showBypass ? (
            <TouchableOpacity
              style={[styles.bypassButton, loading && styles.disabledButton]}
              onPress={handleLocalBypass}
              disabled={loading}
            >
              <Ionicons name="desktop-outline" size={22} color={Colors.verificationBlue} />
              <Text style={styles.bypassTitle}>Preview app (no Firebase)</Text>
              <Text style={styles.bypassHint}>
                Use on localhost to open the full interface instantly. Data stays on this device only.
              </Text>
            </TouchableOpacity>
          ) : null}

          {typeof __DEV__ !== 'undefined' && __DEV__ && devQuickLogin ? (
            <TouchableOpacity
              style={[styles.devQuickButton, loading && styles.disabledButton]}
              onPress={handleDevQuickLogin}
              disabled={loading}
            >
              <Text style={styles.devQuickButtonText}>Firebase dev login (Anas)</Text>
              <Text style={styles.devQuickHint}>Creates user if missing — dev only</Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity style={styles.forgotPasswordButton} onPress={navigateToForgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={navigateToSignup}>
            <Text style={styles.signupLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

function createStyles(Colors: ReturnType<typeof useThemeColors>, gutter: number) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    scrollContainer: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: gutter,
      maxWidth: 520,
      width: '100%',
      alignSelf: 'center',
    },
    themeRow: {
      width: '100%',
      alignItems: 'flex-end',
      marginBottom: Sizes.md,
    },
    themeToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: Sizes.borderRadius,
      borderWidth: 1,
      borderColor: Colors.border,
      backgroundColor: Colors.surface,
    },
    themeToggleText: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
    },
    header: {
      alignItems: 'center',
      marginBottom: Sizes.xxl,
    },
    signInLine: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      marginTop: Sizes.lg,
      textAlign: 'center',
      letterSpacing: 0.3,
    },
    form: {
      marginBottom: Sizes.xl,
      width: '100%',
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.surface,
      borderRadius: Sizes.borderRadius,
      marginBottom: Sizes.md,
      paddingHorizontal: Sizes.md,
      paddingVertical: Sizes.sm,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    input: {
      flex: 1,
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.md,
      color: Colors.text,
      marginLeft: Sizes.sm,
    },
    eyeIcon: {
      padding: Sizes.xs,
    },
    loginButton: {
      backgroundColor: Colors.primary,
      borderRadius: Sizes.borderRadius,
      paddingVertical: Sizes.md,
      alignItems: 'center',
      marginTop: Sizes.md,
      shadowColor: Colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 3,
    },
    disabledButton: {
      opacity: 0.6,
    },
    loginButtonText: {
      fontFamily: FontFamily.semiBold,
      color: Colors.white,
      fontSize: Sizes.fontSize.lg,
    },
    bypassButton: {
      marginTop: Sizes.lg,
      paddingVertical: Sizes.lg,
      paddingHorizontal: Sizes.md,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: Colors.verificationBlue,
      backgroundColor: Colors.verificationBlueDim,
      alignItems: 'center',
      gap: Sizes.sm,
    },
    bypassTitle: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.md,
      color: Colors.verificationBlue,
      textAlign: 'center',
    },
    bypassHint: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textSecondary,
      textAlign: 'center',
      lineHeight: 18,
      paddingHorizontal: Sizes.sm,
    },
    devQuickButton: {
      marginTop: Sizes.md,
      paddingVertical: Sizes.md,
      paddingHorizontal: Sizes.md,
      borderRadius: Sizes.borderRadius,
      borderWidth: 1,
      borderColor: Colors.borderAccent,
      backgroundColor: Colors.verificationBlueDim,
      alignItems: 'center',
    },
    devQuickButtonText: {
      fontFamily: FontFamily.semiBold,
      color: Colors.verificationBlue,
      fontSize: Sizes.fontSize.sm,
    },
    devQuickHint: {
      fontFamily: FontFamily.regular,
      color: Colors.textMuted,
      fontSize: Sizes.fontSize.xs,
      marginTop: Sizes.xs,
      textAlign: 'center',
    },
    forgotPasswordButton: {
      alignItems: 'center',
      marginTop: Sizes.md,
    },
    forgotPasswordText: {
      fontFamily: FontFamily.medium,
      color: Colors.primary,
      fontSize: Sizes.fontSize.sm,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    footerText: {
      fontFamily: FontFamily.regular,
      color: Colors.textSecondary,
      fontSize: Sizes.fontSize.sm,
    },
    signupLink: {
      fontFamily: FontFamily.bold,
      color: Colors.primary,
      fontSize: Sizes.fontSize.sm,
    },
  });
}

export default LoginScreen;
