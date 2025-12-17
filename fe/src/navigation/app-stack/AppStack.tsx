import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HRTabs from './tabs/HRTabs';
import JobSeekerTabs from './tabs/JobSeekerTabs';
import { useAuth, UserRole } from '../../context/AuthContext';
import ProfileScreen from '../../screens/profile/ProfileScreen';
import JobDetailScreen from '../../screens/jobseeker/JobDetailScreen';

const Stack = createNativeStackNavigator();

const AppStack = () => {
  const { user } = useAuth();

  return (
    <Stack.Navigator>
      {user?.role === UserRole.JOBSEEKER ? (
        <>
          <Stack.Screen
            name='JobSeekerHome'
            component={JobSeekerTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name='JobDetail'
            component={JobDetailScreen}
            options={{ title: 'Job Details' }}
          />
        </>
      ) : user?.role === UserRole.HR || user?.role === UserRole.ADMIN ? (
        <>
          <Stack.Screen
            name='HRHome'
            component={HRTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name='JobDetail'
            component={JobDetailScreen}
            options={{ title: 'Job Details' }}
          />
        </>
      ) : (
        <Stack.Screen
          name='Profile'
          component={ProfileScreen}
          options={{ title: 'Profile' }}
        />
      )}
    </Stack.Navigator>
  );
};

export default AppStack;
