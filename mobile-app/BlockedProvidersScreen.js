import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { providers } from './providers';
import { useBlocklist, unblockProvider } from './blocklist';

const NAVY = '#102345';
const ACCENT = '#0754B8';
const MUTED = '#58677D';

export default function BlockedProvidersScreen({ navigation }) {
  const blocklist = useBlocklist();
  const blocked = blocklist.providers.map((id) => providers[id]).filter(Boolean);

  const handleUnblock = (provider) => {
    Alert.alert(
      `Unblock ${provider.name}?`,
      'They will appear in your search results again and can message you.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Unblock', onPress: () => unblockProvider(provider.id) },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Blocked Providers</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageSubtitle}>
          Providers you block can't message you, and they won't appear in your search.
        </Text>

        {blocked.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🚫</Text>
            <Text style={styles.emptyTitle}>No Blocked Providers</Text>
            <Text style={styles.emptyText}>
              If you block a provider from a chat, they will appear here. You can unblock
              them anytime.
            </Text>
          </View>
        ) : (
          blocked.map((p) => (
            <View key={p.id} style={styles.card}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{p.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{p.name}</Text>
                <Text style={styles.category}>{p.category}</Text>
                <Text style={styles.category}>Blocked on: {blocklist.blockedOn['provider:' + p.id]}</Text>
              </View>
              <TouchableOpacity style={styles.unblockButton} onPress={() => handleUnblock(p)}>
                <Text style={styles.unblockText}>Unblock</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#EAF1FC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 12,
  },
  backArrow: { fontSize: 22, color: '#1a1a1a' },
  headerTitle: { fontSize: 17, fontWeight: 'bold', color: NAVY },
  container: { paddingHorizontal: 20, paddingBottom: 40, flexGrow: 1 },
  pageSubtitle: { fontSize: 14, color: '#555', marginBottom: 18, lineHeight: 20 },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: NAVY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
  name: { fontSize: 15, fontWeight: 'bold', color: NAVY, marginBottom: 2 },
  category: { fontSize: 12, color: MUTED },
  unblockButton: {
    borderWidth: 1.5,
    borderColor: ACCENT,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  unblockText: { fontSize: 13, fontWeight: '700', color: ACCENT },

  emptyState: { alignItems: 'center', paddingTop: 70, paddingHorizontal: 30 },
  emptyIcon: { fontSize: 44, marginBottom: 14 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: NAVY, marginBottom: 8 },
  emptyText: { fontSize: 14, color: MUTED, textAlign: 'center', lineHeight: 20 },
});