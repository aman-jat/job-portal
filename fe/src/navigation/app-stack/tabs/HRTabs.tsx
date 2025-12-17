import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import MyJobsScreen from '../../../screens/hr/MyJobsScreen';
import PostJobScreen from '../../../screens/hr/PostJobScreen';
import ProfileScreen from '../../../screens/profile/ProfileScreen';
import ApplicationsScreen from '../../../screens/hr/ApplicationsScreen';

const Tab = createBottomTabNavigator();

export default function HRTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
      }}>
      <Tab.Screen
        name='My Jobs'
        component={MyJobsScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='briefcase-outline' size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name='Post Job'
        component={PostJobScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='add-circle' size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name='Applications'
        component={ApplicationsScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='documents' size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name='Profile'
        component={ProfileScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='person' size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
