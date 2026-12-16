import React, { useEffect } from 'react';
import { StyleSheet, Text, View, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { useInvitationStore } from './src/store/invitationStore';
import { MainTabParamList, RootStackParamList } from './src/navigation/types';
import { registerForPushNotifications, setupNotificationHandlers } from './src/utils/notifications';
import HomeScreen from './src/screens/HomeScreen';
import InvitationScreen from './src/screens/InvitationScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { Colors, Spacing, Typography } from './src/constants/theme';
import FloatingHearts from './src/components/FloatingHearts';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: Colors.pink,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopWidth: 0,
          elevation: 0,
          shadowColor: Colors.pink,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          height: Platform.OS === 'ios' ? 90 : 70,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          fontFamily: Typography.fontFamily,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Приглашения',
          tabBarIcon: ({ focused, color, size }) => (
            <View style={styles.tabIconContainer}>
              <Text style={[styles.tabIcon, { color, fontSize: size }]}>💌</Text>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          title: 'Уведомления',
          tabBarIcon: ({ focused, color, size }) => (
            <View style={styles.tabIconContainer}>
              <Text style={[styles.tabIcon, { color, fontSize: size }]}>🔔</Text>
            </View>
          ),
          tabBarBadge: useInvitationStore.getState().notifications.filter(n => !n.read).length > 0
            ? useInvitationStore.getState().notifications.filter(n => !n.read).length
            : undefined,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Настройки',
          tabBarIcon: ({ focused, color, size }) => (
            <View style={styles.tabIconContainer}>
              <Text style={[styles.tabIcon, { color, fontSize: size }]}>⚙️</Text>
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const { registerPushToken, fetchLocations } = useInvitationStore();

  useEffect(() => {
    // Setup notification handlers
    setupNotificationHandlers();

    // Register for push notifications
    registerForPushNotifications().then((token) => {
      if (token) {
        return registerPushToken(token);
      }
    }).catch((error) => console.error('Unable to register owner push token:', error));

    // Fetch locations
    fetchLocations();

    // Configure status bar
    StatusBar.setBarStyle('dark-content');
    StatusBar.setBackgroundColor(Colors.background);
  }, [registerPushToken]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <NavigationContainer>
        <View style={styles.navContainer}>
          <FloatingHearts count={8} />
          <Stack.Navigator
            screenOptions={{
              headerStyle: {
                backgroundColor: Colors.surface,
              },
              headerShadowVisible: false,
              headerTintColor: Colors.text,
              headerTitleStyle: {
                fontFamily: Typography.fontFamilyDisplay,
                fontWeight: '600',
              },
              contentStyle: { backgroundColor: Colors.background },
            }}
          >
            <Stack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />
            <Stack.Screen
              name="Invitation"
              component={InvitationScreen}
              options={{ title: 'Приглашение' }}
            />
          </Stack.Navigator>
        </View>
      </NavigationContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  navContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabIcon: {
    fontSize: 20,
  },
});