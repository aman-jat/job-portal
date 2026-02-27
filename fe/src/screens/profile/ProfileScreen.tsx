import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../../context/AuthContext';
import {
  useUploadProfilePictureMutation,
  useUploadResumeMutation,
  useParseResumeMutation,
  useApplyParsedDataMutation,
} from '../../store';

export default function ProfileScreen({ navigation }: any) {
  const { user, logout, updateUser } = useAuth();
  const [uploading, setUploading] = useState(false);

  // RTK Query mutation hooks
  const [uploadProfilePic] = useUploadProfilePictureMutation();
  const [uploadResume] = useUploadResumeMutation();
  const [parseResume] = useParseResumeMutation();
  const [applyParsedData] = useApplyParsedDataMutation();

  const handleLogout = async () => {
    console.log('Logout button pressed');
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          console.log('User confirmed logout');
          try {
            await logout();
            console.log('Logout completed');
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        },
      },
    ]);
  };

  const handlePickImage = async () => {
    console.log('handlePickImage called');
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      console.log('Permission status:', status);

      if (status !== 'granted') {
        Alert.alert(
          'Permission needed',
          'Please grant camera roll permissions'
        );
        return;
      }

      console.log('Launching image library...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log('Image picker result:', result);

      if (!result.canceled && result.assets[0]) {
        console.log('Image selected, uploading...', result.assets[0].uri);
        await uploadProfilePicture(result.assets[0].uri);
      } else {
        console.log('Image selection cancelled');
      }
    } catch (error) {
      console.error('Error in handlePickImage:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const uploadProfilePicture = async (uri: string) => {
    setUploading(true);
    try {
      console.log('Starting upload for URI:', uri);
      const formData = new FormData();
      const filename = uri.split('/').pop() || 'profile.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      console.log('File details:', { filename, type });

      formData.append('profilePicture', {
        uri,
        name: filename,
        type,
      } as any);

      console.log('Sending request to server...');
      const response = await uploadProfilePic(formData).unwrap();
      console.log('Upload response:', response);

      updateUser({ profilePicture: (response as any).profilePicture });
      Alert.alert('Success', 'Profile picture updated!');
    } catch (error: any) {
      console.error('Upload error:', error);
      const errorMessage =
        error.data?.message || 'Failed to upload profile picture';
      Alert.alert('Error', errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const handlePickResume = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (result.assets && result.assets[0]) {
        await handleUploadResume(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking document:', error);
    }
  };

  const handleUploadResume = async (uri: string) => {
    setUploading(true);
    try {
      const formData = new FormData();
      const filename = uri.split('/').pop() || 'resume.pdf';

      formData.append('resume', {
        uri,
        name: filename,
        type: 'application/pdf',
      } as any);

      await uploadResume(formData).unwrap();
      Alert.alert('Success', 'Resume uploaded! Would you like to parse it?', [
        { text: 'Later', style: 'cancel' },
        { text: 'Parse Now', onPress: handleParseResume },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleParseResume = async () => {
    setUploading(true);
    try {
      const response = await parseResume().unwrap();
      const parsedData = (response as any).data || response;

      Alert.alert(
        'Resume Parsed',
        `Found:\n• ${parsedData.experiences?.length || 0} experiences\n• ${
          parsedData.skills?.length || 0
        } skills\n• ${
          parsedData.projects?.length || 0
        } projects\n\nWould you like to update your profile with this information?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Update Profile',
            onPress: () => handleApplyParsedData(parsedData),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to parse resume');
    } finally {
      setUploading(false);
    }
  };

  const handleApplyParsedData = async (data: any) => {
    try {
      await applyParsedData(data).unwrap();
      Alert.alert('Success', 'Profile updated with resume data!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.changePhotoButton}
            onPress={handlePickImage}
            disabled={uploading}>
            {uploading ? (
              <ActivityIndicator size='small' color='#007AFF' />
            ) : (
              <Text style={styles.changePhotoText}>Change Photo</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile Information</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Phone:</Text>
          <Text style={styles.infoValue}>{user?.phone || 'Not provided'}</Text>
        </View>

        {user?.company && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Company:</Text>
            <Text style={styles.infoValue}>{user.company.name}</Text>
          </View>
        )}
      </View>

      {user?.role === 'jobseeker' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resume</Text>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={handlePickResume}
            disabled={uploading}>
            {uploading ? (
              <ActivityIndicator color='#007AFF' />
            ) : (
              <Text style={styles.uploadButtonText}>Upload Resume (PDF)</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 50,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
  },
  changePhotoButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  changePhotoText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  roleBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  roleText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 15,
    color: '#666',
    width: 100,
  },
  infoValue: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  uploadButton: {
    backgroundColor: '#f0f0f0',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
  },
  uploadButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  logoutButtonText: {
    color: '#F44336',
    fontSize: 16,
    fontWeight: '600',
  },
});
