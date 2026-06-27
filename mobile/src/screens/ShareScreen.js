import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView } from 'react-native';

export default function ShareScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [availability, setAvailability] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    if (title && description && availability) {
      setSuccess(true);
      setTitle('');
      setDescription('');
      setAvailability('');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formBox}>
        <Text style={styles.header}>Post a Resource</Text>
        
        {success && (
          <Text style={styles.successText}>✓ Resource listed successfully!</Text>
        )}

        <View style={styles.field}>
          <Text style={styles.label}>Resource Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Scientific Calculator"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Condition details, pickup notes..."
            placeholderTextColor="#94a3b8"
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Lending Term</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 1 Semester"
            placeholderTextColor="#94a3b8"
            value={availability}
            onChangeText={setAvailability}
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Post Listing</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#03001e',
    padding: 15,
  },
  formBox: {
    backgroundColor: 'rgba(10, 17, 40, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(0, 180, 216, 0.18)',
    borderRadius: 16,
    padding: 20,
    marginTop: 10,
  },
  header: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  field: {
    marginBottom: 15,
  },
  label: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  input: {
    height: 44,
    backgroundColor: 'rgba(28, 37, 65, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(0, 180, 216, 0.2)',
    borderRadius: 10,
    paddingHorizontal: 12,
    color: '#fff',
    fontSize: 12,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 10,
  },
  button: {
    backgroundColor: '#00b4d8',
    borderRadius: 10,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  successText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  }
});
