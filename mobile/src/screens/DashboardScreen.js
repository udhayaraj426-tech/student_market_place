import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';

export default function DashboardScreen({ navigation }) {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // API Call Fallback to localhost proxy or mock
  const fetchResources = async () => {
    try {
      setLoading(true);
      // Using local network endpoints or mock listings for demonstration
      const res = await fetch(`http://127.0.0.1:5000/api/resources?search=${search}`);
      const data = await res.json();
      if (!data.error) {
        setResources(data);
      }
    } catch (err) {
      console.warn("API offline, loading mock mobile data...");
      setResources([
        {
          id: '1',
          title: 'Python Crash Course, 3rd Edition',
          description: 'Excellent textbook for beginners. Barely used.',
          category: 'ACADEMIC',
          condition: 'LIKE_NEW',
          status: 'AVAILABLE',
          image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=500',
          availabilityPeriod: '1 Semester',
          owner: { name: 'John Doe', trustScore: 4.9 }
        },
        {
          id: '2',
          title: 'Scientific Calculator fx-991EX',
          description: 'Advanced calculator required for engineering mathematics.',
          category: 'ACADEMIC',
          condition: 'GOOD',
          status: 'AVAILABLE',
          image: 'https://images.unsplash.com/photo-1574607383476-f517f260d30b?w=500',
          availabilityPeriod: '2 Weeks',
          owner: { name: 'Jane Smith', trustScore: 4.6 }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [search]);

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('ResourceDetails', { id: item.id })}
    >
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardCategory}>{item.category}</Text>
          <Text style={styles.cardStatus}>{item.status}</Text>
        </View>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDescription} numberOfLines={2}>{item.description}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardOwner}>👤 {item.owner.name} • ⭐ {item.owner.trustScore.toFixed(1)}</Text>
          <Text style={styles.cardPeriod}>{item.availabilityPeriod}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchBar}
        placeholder="Search resources..."
        placeholderTextColor="#94a3b8"
        value={search}
        onChangeText={setSearch}
      />
      {loading ? (
        <ActivityIndicator size="large" color="#00b4d8" style={styles.loader} />
      ) : (
        <FlatList
          data={resources}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No listings found</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#03001e',
    padding: 15,
  },
  searchBar: {
    height: 48,
    backgroundColor: 'rgba(28, 37, 65, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(0, 180, 216, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 15,
    color: '#fff',
    fontSize: 14,
    marginBottom: 15,
  },
  loader: {
    marginTop: 50,
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: 'rgba(10, 17, 40, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(0, 180, 216, 0.18)',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 15,
  },
  cardImage: {
    height: 150,
    width: '100%',
  },
  cardContent: {
    padding: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  cardCategory: {
    color: '#00b4d8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardStatus: {
    color: '#fff',
    backgroundColor: '#10b981',
    fontSize: 8,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  cardDescription: {
    color: '#cbd5e1',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 15,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 180, 216, 0.1)',
    paddingTop: 10,
  },
  cardOwner: {
    color: '#94a3b8',
    fontSize: 10,
  },
  cardPeriod: {
    color: '#00b4d8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 50,
  }
});
