import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import ProfileScreen from '../../../screens/profile/ProfileScreen';
import JobListScreen from '../../../screens/jobseeker/JobListScreen';
import MyApplicationsScreen from '../../../screens/jobseeker/MyApplicationsScreen';

const Tab = createBottomTabNavigator();

export default function JobSeekerTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
      }}>
      <Tab.Screen
        name='Jobs'
        component={JobListScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='briefcase' size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name='My Applications'
        component={MyApplicationsScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='document-text' size={size} color={color} />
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
