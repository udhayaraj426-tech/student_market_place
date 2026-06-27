import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity } from 'react-native';

export default function ChatScreen() {
  const [chats, setChats] = useState([
    {
      id: '1',
      senderName: 'John Doe',
      lastMessage: 'Hey Jane! I can meet you tomorrow around 2 PM near the library cafe.',
      timestamp: '2:14 PM',
      unread: true,
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=john'
    }
  ]);

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.chatRow}>
      <Image source={{ uri: item.avatar }} style={styles.avatar} />
      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          <Text style={styles.senderName}>{item.senderName}</Text>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
        </View>
        <Text style={styles.lastMessage} numberOfLines={1}>{item.lastMessage}</Text>
      </View>
      {item.unread && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={chats}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Your inbox is empty</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#03001e',
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(28, 37, 65, 0.3)',
    backgroundColor: 'rgba(10, 17, 40, 0.2)',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1c2541',
  },
  chatContent: {
    flex: 1,
    marginLeft: 12,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  senderName: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  timestamp: {
    color: '#94a3b8',
    fontSize: 10,
  },
  lastMessage: {
    color: '#94a3b8',
    fontSize: 12,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00b4d8',
    marginLeft: 10,
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 50,
  }
});
