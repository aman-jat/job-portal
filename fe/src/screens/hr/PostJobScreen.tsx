import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useCreateJobMutation } from '../../store';

export default function PostJobScreen({ navigation }: any) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('full-time');
  const [experienceLevel, setExperienceLevel] = useState('mid');

  // RTK Query mutation hook
  const [createJob, { isLoading }] = useCreateJobMutation();

  const handlePostJob = async () => {
    if (
      !title ||
      !description ||
      !skills ||
      !minSalary ||
      !maxSalary ||
      !location
    ) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const skillsArray = skills
      .split(',')
      .map(s => s.trim())
      .filter(s => s);

    if (skillsArray.length === 0) {
      Alert.alert('Error', 'Please add at least one skill');
      return;
    }

    try {
      await createJob({
        title,
        description,
        skills: skillsArray,
        salaryRange: {
          min: parseInt(minSalary),
          max: parseInt(maxSalary),
          currency: 'USD',
        },
        location,
        jobType,
        experienceLevel,
      } as any).unwrap();

      Alert.alert('Success', 'Job posted successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // Reset form
            setTitle('');
            setDescription('');
            setSkills('');
            setMinSalary('');
            setMaxSalary('');
            setLocation('');
            navigation.navigate('My Jobs');
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.data?.message || 'Failed to post job');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Post a Job</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Job Title *</Text>
          <TextInput
            style={styles.input}
            placeholder='e.g. Senior React Developer'
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder='Describe the role, responsibilities, and requirements...'
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={6}
            textAlignVertical='top'
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Skills (comma separated) *</Text>
          <TextInput
            style={styles.input}
            placeholder='e.g. React, TypeScript, Node.js'
            value={skills}
            onChangeText={setSkills}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder='e.g. New York, NY or Remote'
            value={location}
            onChangeText={setLocation}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputContainer, styles.halfWidth]}>
            <Text style={styles.label}>Min Salary (USD) *</Text>
            <TextInput
              style={styles.input}
              placeholder='50000'
              value={minSalary}
              onChangeText={setMinSalary}
              keyboardType='numeric'
            />
          </View>

          <View style={[styles.inputContainer, styles.halfWidth]}>
            <Text style={styles.label}>Max Salary (USD) *</Text>
            <TextInput
              style={styles.input}
              placeholder='80000'
              value={maxSalary}
              onChangeText={setMaxSalary}
              keyboardType='numeric'
            />
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Job Type *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={jobType}
              onValueChange={setJobType}
              style={styles.picker}>
              <Picker.Item label='Full Time' value='full-time' />
              <Picker.Item label='Part Time' value='part-time' />
              <Picker.Item label='Contract' value='contract' />
              <Picker.Item label='Internship' value='internship' />
              <Picker.Item label='Freelance' value='freelance' />
            </Picker>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Experience Level *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={experienceLevel}
              onValueChange={setExperienceLevel}
              style={styles.picker}>
              <Picker.Item label='Entry Level' value='entry' />
              <Picker.Item label='Mid Level' value='mid' />
              <Picker.Item label='Senior Level' value='senior' />
              <Picker.Item label='Lead/Principal' value='lead' />
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={styles.postButton}
          onPress={handlePostJob}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color='#fff' />
          ) : (
            <Text style={styles.postButtonText}>Post Job</Text>
          )}
        </TouchableOpacity>
      </View>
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
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
  },
  textArea: {
    minHeight: 120,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfWidth: {
    flex: 1,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  postButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  postButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
