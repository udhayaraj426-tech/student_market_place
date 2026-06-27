import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';

// Screen imports
import DashboardScreen from './src/screens/DashboardScreen';
import ResourceDetailsScreen from './src/screens/ResourceDetailsScreen';
import ShareScreen from './src/screens/ShareScreen';
import ChatScreen from './src/screens/ChatScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0a1128', borderBottomWidth: 0 },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarStyle: { backgroundColor: '#0a1128', borderTopWidth: 0, paddingBottom: 5 },
        tabBarActiveTintColor: '#00b4d8',
        tabBarInactiveTintColor: '#94a3b8'
      }}
    >
      <Tab.Screen 
        name="Feed" 
        component={DashboardScreen} 
        options={{ title: 'CollegeShare Feed' }}
      />
      <Tab.Screen 
        name="Share" 
        component={ShareScreen} 
        options={{ title: 'Share Resource' }}
      />
      <Tab.Screen 
        name="Chat" 
        component={ChatScreen} 
        options={{ title: 'Inbox' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#0a1128' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' }
          }}
        >
          <Stack.Screen 
            name="Main" 
            component={HomeTabs} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="ResourceDetails" 
            component={ResourceDetailsScreen} 
            options={{ title: 'Resource Specifications' }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
