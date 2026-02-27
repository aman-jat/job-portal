import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
  useGetJobApplicationsQuery,
  useUpdateApplicationStatusMutation,
} from '../../store';

export default function ApplicationsScreen({ route, navigation }: any) {
  const { jobId } = route?.params || {};

  // RTK Query hooks
  const {
    data: applications = [],
    isLoading,
    isFetching,
    refetch,
    error,
  } = useGetJobApplicationsQuery(jobId, {
    skip: !jobId, // Don't fetch if no jobId
  });

  const [updateStatus] = useUpdateApplicationStatusMutation();

  const handleStatusChange = async (
    applicationId: string,
    newStatus: string
  ) => {
    try {
      await updateStatus({ id: applicationId, status: newStatus }).unwrap();
      Alert.alert('Success', 'Application status updated');
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return '#4CAF50';
      case 'rejected':
        return '#F44336';
      case 'shortlisted':
        return '#FF9800';
      case 'reviewing':
        return '#2196F3';
      default:
        return '#9E9E9E';
    }
  };

  const renderApplicationCard = ({ item }: { item: any }) => (
    <View style={styles.applicationCard}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.applicantName}>{item.applicant?.name}</Text>
          <Text style={styles.applicantEmail}>{item.applicant?.email}</Text>
          {item.applicant?.phone && (
            <Text style={styles.applicantPhone}>{item.applicant.phone}</Text>
          )}
        </View>
      </View>

      {item.coverLetter && (
        <View style={styles.coverLetterSection}>
          <Text style={styles.coverLetterTitle}>Cover Letter:</Text>
          <Text style={styles.coverLetterText} numberOfLines={3}>
            {item.coverLetter}
          </Text>
        </View>
      )}

      <View style={styles.statusSection}>
        <Text style={styles.statusLabel}>Status:</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={item.status}
            onValueChange={value => handleStatusChange(item._id, value)}
            style={styles.picker}>
            <Picker.Item label='Pending' value='pending' />
            <Picker.Item label='Reviewing' value='reviewing' />
            <Picker.Item label='Shortlisted' value='shortlisted' />
            <Picker.Item label='Accepted' value='accepted' />
            <Picker.Item label='Rejected' value='rejected' />
          </Picker>
        </View>
      </View>

      <Text style={styles.appliedDate}>
        Applied: {new Date(item.createdAt).toLocaleDateString()}
      </Text>
    </View>
  );

  if (!jobId) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>
          Please select a job to view applications
        </Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size='large' color='#007AFF' />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Failed to load applications</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Applications</Text>
        <Text style={styles.headerSubtitle}>{applications.length} total</Text>
      </View>

      <FlatList
        data={applications}
        renderItem={renderApplicationCard}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No applications yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  listContent: {
    padding: 15,
  },
  applicationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    marginBottom: 12,
  },
  applicantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  applicantEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  applicantPhone: {
    fontSize: 14,
    color: '#999',
  },
  coverLetterSection: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  coverLetterTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  coverLetterText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  statusSection: {
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  appliedDate: {
    fontSize: 13,
    color: '#999',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  errorText: {
    fontSize: 16,
    color: '#ff3b30',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
