import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';

export default function ResourceDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [purpose, setPurpose] = useState('');
  const [duration, setDuration] = useState('');
  const [success, setSuccess] = useState(false);

  const fetchDetails = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/resources/${id}`);
      const data = await res.json();
      if (!data.error) {
        setResource(data);
      }
    } catch (err) {
      // Mock details
      setResource({
        id,
        title: 'Python Crash Course, 3rd Edition',
        description: 'Excellent textbook for beginners. Contains exercises and solutions. Barely used.',
        category: 'ACADEMIC',
        condition: 'LIKE_NEW',
        status: 'AVAILABLE',
        image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=500',
        availabilityPeriod: '1 Semester',
        owner: { name: 'John Doe', trustScore: 4.9, department: 'Electronics' }
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleRequestSubmit = () => {
    setSuccess(true);
  };

  if (loading || !resource) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#00b4d8" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: resource.image }} style={styles.image} />
      
      <View style={styles.content}>
        <Text style={styles.category}>{resource.category}</Text>
        <Text style={styles.title}>{resource.title}</Text>
        <Text style={styles.description}>{resource.description}</Text>

        <View style={styles.metaContainer}>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>Condition</Text>
            <Text style={styles.metaValue}>{resource.condition}</Text>
          </View>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>Lending Term</Text>
            <Text style={styles.metaValue}>{resource.availabilityPeriod}</Text>
          </View>
        </View>

        {/* Owner Info */}
        <View style={styles.ownerBox}>
          <Text style={styles.ownerTitle}>Owner Specifications</Text>
          <Text style={styles.ownerName}>👤 {resource.owner.name} ({resource.owner.department})</Text>
          <Text style={styles.ownerScore}>⭐ Trust Rating: {resource.owner.trustScore.toFixed(1)} / 5.0</Text>
        </View>

        {/* Request Form */}
        <View style={styles.formBox}>
          <Text style={styles.formTitle}>Request this Resource</Text>
          
          {success ? (
            <Text style={styles.successText}>✓ Borrow request submitted successfully!</Text>
          ) : (
            <>
              <TextInput
                style={styles.input}
                placeholder="Purpose of borrowing (e.g. Exam study)"
                placeholderTextColor="#94a3b8"
                value={purpose}
                onChangeText={setPurpose}
              />
              <TextInput
                style={styles.input}
                placeholder="Duration needed (e.g. 5 Days)"
                placeholderTextColor="#94a3b8"
                value={duration}
                onChangeText={setDuration}
              />
              <TouchableOpacity style={styles.button} onPress={handleRequestSubmit}>
                <Text style={styles.buttonText}>Submit Borrow Request</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#03001e',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    height: 220,
    width: '100%',
  },
  content: {
    padding: 20,
  },
  category: {
    color: '#00b4d8',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  description: {
    color: '#cbd5e1',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 20,
  },
  metaContainer: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 25,
  },
  metaBox: {
    flex: 1,
    backgroundColor: 'rgba(28, 37, 65, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(0, 180, 216, 0.15)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  metaLabel: {
    color: '#94a3b8',
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  metaValue: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  ownerBox: {
    backgroundColor: 'rgba(10, 17, 40, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(0, 180, 216, 0.18)',
    borderRadius: 16,
    padding: 15,
    marginBottom: 25,
  },
  ownerTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 180, 216, 0.1)',
    paddingBottom: 5,
  },
  ownerName: {
    color: '#cbd5e1',
    fontSize: 12,
    marginBottom: 5,
  },
  ownerScore: {
    color: '#00b4d8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  formBox: {
    backgroundColor: 'rgba(10, 17, 40, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(0, 180, 216, 0.18)',
    borderRadius: 16,
    padding: 15,
  },
  formTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 15,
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
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#00b4d8',
    borderRadius: 10,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  successText: {
    color: '#10b981',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 15,
  }
});
