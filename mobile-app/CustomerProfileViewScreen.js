import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useJourney, canViewCustomerProfile, PROFILE_WINDOW_DAYS } from './journeyStore';
import { customers } from './customers';
import { blockCustomer } from './blocklist';

const NAVY = '#102345';
const ACCENT = '#0754B8';
const MUTED = '#58677D';
const DECLINE_RED = '#DC4545';

const stageLabels = [
  'Booking confirmed',
  'On the way',
  'Arrived',
  'Service in progress',
  'Completed',
];

// What a provider sees when they tap a customer's name or picture. It is a separate
// screen from the customer's own private profile, and it only opens for a provider who
// has a request or booking with that customer (see canViewCustomerProfile).
export default function CustomerProfileViewScreen({ navigation, route }) {
  const { requests } = useJourney();
  const customer = customers[route?.params?.customerId] ?? customers.sarah;
  const request = customer.requestId ? requests[customer.requestId] : null;
  const allowed = canViewCustomerProfile(request);
  const completed = customer.baseCompleted + (request?.completedCount || 0);

  // Where this customer's request with you stands
  let requestStatus = null;
  if (request && request.status !== 'draft') {
    requestStatus =
      request.status === 'new'
        ? 'New request, waiting for your reply'
        : request.status === 'quoted'
        ? 'Quotation sent, waiting for the customer'
        : request.status === 'accepted'
        ? request.paid
          ? 'Job completed and paid'
          : stageLabels[request.stage]
        : request.status === 'declined'
        ? 'You declined this request'
        : 'The customer declined your quotation';
  }

  const handleMoreOptions = () => {
    Alert.alert('More Options', null, [
      {
        text: 'Report Customer',
        onPress: () =>
          navigation.navigate('ReportProblem', {
            role: 'provider',
            service: request?.service ?? 'Customer',
            party: customer.name,
            date: request?.date,
            presetIssue: 'Inappropriate behaviour',
          }),
      },
      { text: 'Block Customer', style: 'destructive', onPress: handleBlock },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleBlock = () => {
    const open =
      request &&
      (request.status === 'new' ||
        request.status === 'quoted' ||
        (request.status === 'accepted' && !request.paid));
    if (open) {
      Alert.alert(
        "You can't block them yet",
        'This customer has a request or booking with you that is still open. Finish or decline it first.'
      );
      return;
    }
    Alert.alert(
      `Block ${customer.name}?`,
      'They will no longer be able to send you requests. You can unblock them anytime in Blocked Customers.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: () => {
            blockCustomer(customer.id);
            navigation.navigate('BlockedCustomers');
          },
        },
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
        <Text style={styles.headerTitle}>Customer Profile</Text>
        {allowed ? (
          <TouchableOpacity onPress={handleMoreOptions}>
            <Text style={styles.moreIcon}>⋯</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 22 }} />
        )}
      </View>

      {!allowed ? (
        <View style={styles.lockedWrap}>
          <Text style={styles.lockedIcon}>🔒</Text>
          <Text style={styles.lockedTitle}>Profile not available</Text>
          <Text style={styles.lockedText}>
            You can open a customer's profile while they have a request or booking with
            you, and for {PROFILE_WINDOW_DAYS} days after it ends.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile card */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{customer.initials}</Text>
            </View>
            <Text style={styles.name}>{customer.name}</Text>
            <Text style={styles.role}>Customer</Text>
            <Text style={styles.area}>📍 {customer.area}</Text>
            {customer.phoneVerified && (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓ Phone Verified</Text>
              </View>
            )}
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{completed}</Text>
              <Text style={styles.statLabel}>Completed Bookings</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValueSmall}>{customer.memberSince}</Text>
              <Text style={styles.statLabel}>Member Since</Text>
            </View>
          </View>

          {/* This customer's request with you */}
          {requestStatus && (
            <>
              <Text style={styles.sectionLabel}>RELATED REQUEST</Text>
              <View style={styles.card}>
                <Text style={styles.requestTitle}>{request.service}</Text>
                <Text style={styles.requestStatus}>{requestStatus}</Text>
              </View>
            </>
          )}

          {/* What you can and cannot see */}
          <Text style={styles.sectionLabel}>WHAT YOU CAN SEE</Text>
          <View style={styles.card}>
            <Text style={styles.seeRow}>✓  Name, picture and general area</Text>
            <Text style={styles.seeRow}>✓  When they joined and completed bookings</Text>
            <Text style={styles.seeRow}>
              ✗  Phone number and email stay private. Use Messages to contact them
            </Text>
            <Text style={styles.seeRow}>
              ✗  The exact address is shared only after the booking is confirmed
            </Text>
          </View>
          <Text style={styles.note}>
            Customer profiles are not public. You can open this one while the customer has
            a request or booking with you, and for {PROFILE_WINDOW_DAYS} days after.
          </Text>

          {/* Message */}
          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('ProviderChat', { conversationId: customer.chatId })}
          >
            <Text style={styles.primaryButtonText}>Message Customer</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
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
    paddingBottom: 16,
  },
  backArrow: { fontSize: 22, color: '#1a1a1a' },
  headerTitle: { fontSize: 17, fontWeight: 'bold', color: NAVY },
  moreIcon: { fontSize: 20, color: '#1a1a1a' },
  container: { paddingHorizontal: 20, paddingBottom: 40 },

  profileCard: {
    backgroundColor: '#DCE7F5',
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: NAVY,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarText: { color: '#ffffff', fontSize: 32, fontWeight: 'bold' },
  name: { fontSize: 20, fontWeight: 'bold', color: NAVY, marginBottom: 2 },
  role: { fontSize: 13, color: MUTED, marginBottom: 8 },
  area: { fontSize: 14, color: '#444' },
  verifiedBadge: {
    backgroundColor: '#e6f4ea',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 14,
    marginTop: 10,
  },
  verifiedText: { fontSize: 12, fontWeight: '700', color: '#1e8e3e' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  statCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 14,
  },
  statValue: { fontSize: 24, fontWeight: 'bold', color: NAVY, marginBottom: 4 },
  statValueSmall: { fontSize: 17, fontWeight: 'bold', color: NAVY, marginTop: 6, marginBottom: 7 },
  statLabel: { fontSize: 13, fontWeight: '600', color: MUTED },

  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: MUTED,
    letterSpacing: 1,
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
  },
  requestTitle: { fontSize: 16, fontWeight: 'bold', color: NAVY, marginBottom: 4 },
  requestStatus: { fontSize: 14, color: '#444' },
  seeRow: { fontSize: 14, color: '#444', lineHeight: 20, paddingVertical: 5 },
  note: { fontSize: 12, color: MUTED, lineHeight: 18, marginBottom: 22 },

  primaryButton: {
    backgroundColor: NAVY,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },

  lockedWrap: { alignItems: 'center', paddingTop: 90, paddingHorizontal: 30 },
  lockedIcon: { fontSize: 44, marginBottom: 14 },
  lockedTitle: { fontSize: 18, fontWeight: 'bold', color: NAVY, marginBottom: 8 },
  lockedText: { fontSize: 14, color: MUTED, textAlign: 'center', lineHeight: 21 },
}); 