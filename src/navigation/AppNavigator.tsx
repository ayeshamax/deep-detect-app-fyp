import React, { useMemo } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme as NavLightTheme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import { useThemeColors, useTheme } from '../contexts/ThemeContext';
import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import NewsroomHeader from '../components/NewsroomHeader';

import HomeScreen from '../screens/HomeScreen';
import UploadScreen from '../screens/UploadScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResultScreen from '../screens/ResultScreen';

import { useAuth } from '../contexts/AuthContext';
import LoadingScreen from '../components/LoadingScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const AuthStack = () => {
  const colors = useThemeColors();
  const authHeaderOptions = useMemo(
    () => ({
      headerStyle: {
        backgroundColor: colors.navBar,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      },
      headerTintColor: colors.text,
      headerTitleStyle: {
        fontFamily: FontFamily.bold,
        fontSize: Sizes.fontSize.md,
      },
    }),
    [colors]
  );

  return (
    <Stack.Navigator screenOptions={authHeaderOptions}>
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
      <Stack.Screen name="Signup" component={SignupScreen} options={{ title: 'Create Account' }} />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{ title: 'Reset Password' }}
      />
    </Stack.Navigator>
  );
};

const MainTabs = () => {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  const tabBarStyle = useMemo(
    () => ({
      backgroundColor: colors.navBar,
      borderTopColor: colors.border,
      borderTopWidth: 1,
      paddingTop: 6,
      paddingBottom: Math.max(insets.bottom, 8),
      height: 52 + Math.max(insets.bottom, 8),
      elevation: 8,
      shadowOpacity: 0.08,
    }),
    [colors.navBar, colors.border, insets.bottom]
  );

  const screenOptions = useMemo(
    () =>
      ({ route }: { route: { name: string } }) => ({
        headerShown: true,
        header: () => <NewsroomHeader />,
        tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Upload') {
            iconName = focused ? 'shield-checkmark' : 'shield-outline';
          } else if (route.name === 'History') {
            iconName = focused ? 'archive' : 'archive-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.verificationBlue,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle,
        tabBarLabelStyle: {
          fontFamily: FontFamily.medium,
          fontSize: 11,
        },
      }),
    [colors, tabBarStyle]
  );

  return (
    <Tab.Navigator tabBar={Platform.OS === 'web' ? () => null : undefined} screenOptions={screenOptions}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="Upload" component={UploadScreen} options={{ title: 'Analyze' }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ title: 'Archive' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Account' }} />
    </Tab.Navigator>
  );
};

const MainStack = () => {
  const colors = useThemeColors();
  const resultHeaderOptions = useMemo(
    () => ({
      title: 'Verification result',
      headerStyle: {
        backgroundColor: colors.navBar,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      },
      headerTintColor: colors.text,
      headerTitleStyle: {
        fontFamily: FontFamily.bold,
        fontSize: Sizes.fontSize.md,
        color: colors.text,
      },
    }),
    [colors]
  );

  return (
    <Stack.Navigator>
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="Result"
        component={ResultScreen}
        options={{
          ...resultHeaderOptions,
          /** Lets the scene fill height so ScrollView can scroll (esp. web) */
          cardStyle: { flex: 1 },
        }}
      />
    </Stack.Navigator>
  );
};

const AppNavigator = () => {
  const { user, loading } = useAuth();
  const colors = useThemeColors();
  const { resolved } = useTheme();

  const navTheme = useMemo(
    () => ({
      ...(resolved === 'dark' ? DarkTheme : NavLightTheme),
      colors: {
        ...(resolved === 'dark' ? DarkTheme.colors : NavLightTheme.colors),
        background: colors.background,
        card: colors.navBar,
        text: colors.text,
        border: colors.border,
        primary: colors.verificationBlue,
      },
    }),
    [colors, resolved]
  );

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      {user ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default AppNavigator;
