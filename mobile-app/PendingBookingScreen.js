import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useLiveProviders } from './providers';
import openWebPage from './openWebPage';

const NAVY = '#102345';
const ACCENT = '#0754B8';
const GREEN = '#2ecc71';
const MUTED = '#58677D';
const DECLINE_RED = '#DC4545';

const steps = ['Request Sent', 'Provider Confirmation', 'Booking Confirmed'];

// The details of a request that is still waiting for the provider, such as the Sarah
// Cleaning Services example on My Bookings. It is opened with the details to show:
//   navigation.navigate('PendingBooking', { providerId, service, date, location, price })
export default function PendingBookingScreen({ navigation, route }) {
  const params = route?.params ?? {};
  const live = useLiveProviders();
  const provider = live[params.providerId] ?? live.sarahCleaning;

  const handleMoreOptions = () => {
    Alert.alert('More Options', null, [
      {
        text: 'Report a Problem',
        onPress: () =>
          navigation.navigate('ReportProblem', {
            role: 'customer',
            status: 'Awaiting Confirmation',
            service: params.service,
            party: provider.name,
            date: params.date,
          }),
      },
      { text: 'Get Help', onPress: () => openWebPage('customerHelp') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleCancelRequest = () => {
    Alert.alert(
      'Cancel this request?',
      `${provider.name} will be told that you no longer need this service.`,
      [
        { text: 'Keep Request', style: 'cancel' },
        {
          text: 'Cancel Request',
          style: 'destructive',
          // Placeholder until accounts and the backend exist.
          onPress: () =>
            Alert.alert('Request cancelled', 'Your request has been cancelled.', [
              { text: 'OK', onPress: () => navigation.goBack() },
            ]),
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
        <Text style={styles.headerTitle}>Booking Details</Text>
        <TouchableOpacity onPress={handleMoreOptions}>
          <Text style={styles.moreIcon}>⋯</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusTitleRow}>
            <View style={styles.statusDot} />
            <Text style={styles.statusTitle}>Awaiting Confirmation</Text>
          </View>
          <Text style={styles.statusSub}>
            {provider.name} has your request and has not confirmed it yet.
          </Text>
        </View>

        {/* Provider */}
        <Text style={styles.sectionLabel}>PROVIDER INFORMATION</Text>
        <View style={styles.card}>
          <Text style={styles.providerName}>{provider.name}</Text>
          <Text style={styles.providerCategory}>{provider.category}</Text>
          <Text style={styles.providerRating}>
            ⭐ {provider.rating} · {provider.reviewCount} reviews
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('ProviderProfile', { providerId: provider.id })}
          >
            <Text style={styles.link}>View Profile →</Text>
          </TouchableOpacity>
        </View>

        {/* Service */}
        <Text style={styles.sectionLabel}>SERVICE INFORMATION</Text>
        <View style={styles.card}>
          <Text style={styles.jobTitle}>{params.service ?? 'Requested service'}</Text>
          {!!params.date && <Text style={styles.detailText}>📅 {params.date}</Text>}
          {!!params.location && <Text style={styles.detailText}>📍 {params.location}</Text>}
          {!!params.price && <Text style={styles.detailText}>💰 {params.price}</Text>}
        </View>

        {/* Progress */}
        <Text style={styles.sectionLabel}>PROGRESS</Text>
        <View style={styles.progressCard}>
          {steps.map((label, index) => {
            const done = index === 0;
            const current = index === 1;
            return (
              <View key={label} style={styles.progressRow}>
                <View style={styles.progressLeft}>
                  <View
                    style={[
                      styles.progressDot,
                      done && styles.progressDotDone,
                      current && styles.progressDotCurrent,
                    ]}
                  >
                    <Text style={styles.progressDotText}>{done ? '✓' : ''}</Text>
                  </View>
                  {index < steps.length - 1 && (
                    <View style={[styles.progressLine, done && styles.progressLineDone]} />
                  )}
                </View>
                <Text
                  style={[
                    styles.progressLabel,
                    done && styles.progressLabelDone,
                    current && styles.progressLabelCurrent,
                  ]}
                >
                  {label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Actions */}
        <TouchableOpacity
          style={styles.primaryButton}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Chat', { conversationId: provider.chatId })}
        >
          <Text style={styles.primaryButtonText}>Message Provider</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleCancelRequest}>
          <Text style={styles.cancelText}>Cancel Request</Text>
        </TouchableOpacity>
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
    paddingBottom: 16,
  },
  backArrow: { fontSize: 22, color: '#1a1a1a' },
  headerTitle: { fontSize: 17, fontWeight: 'bold', color: NAVY },
  moreIcon: { fontSize: 20, color: '#1a1a1a' },
  container: { paddingHorizontal: 20, paddingBottom: 40 },

  statusCard: {
    backgroundColor: '#DCE7F5',
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
  },
  statusTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e0a100',
    marginRight: 10,
  },
  statusTitle: { fontSize: 17, fontWeight: 'bold', color: NAVY },
  statusSub: { fontSize: 13, color: '#444', lineHeight: 19 },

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
    marginBottom: 24,
  },
  providerName: { fontSize: 16, fontWeight: 'bold', color: NAVY, marginBottom: 4 },
  providerCategory: { fontSize: 13, color: '#555', marginBottom: 4 },
  providerRating: { fontSize: 13, color: '#555', marginBottom: 10 },
  link: { fontSize: 14, fontWeight: '600', color: ACCENT },
  jobTitle: { fontSize: 16, fontWeight: 'bold', color: NAVY, marginBottom: 10 },
  detailText: { fontSize: 14, color: '#444', marginBottom: 6 },

  progressCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18,
    marginBottom: 24,
  },
  progressRow: { flexDirection: 'row', alignItems: 'flex-start' },
  progressLeft: { alignItems: 'center', width: 26 },
  progressDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#ccc',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressDotDone: { backgroundColor: GREEN, borderColor: GREEN },
  progressDotCurrent: { borderColor: ACCENT, borderWidth: 3 },
  progressDotText: { color: '#ffffff', fontSize: 12, fontWeight: 'bold' },
  progressLine: { width: 2, height: 30, backgroundColor: '#ccc' },
  progressLineDone: { backgroundColor: GREEN },
  progressLabel: { fontSize: 14, color: '#999', marginLeft: 12, marginTop: 2 },
  progressLabelDone: { color: '#1a1a1a', fontWeight: '600' },
  progressLabelCurrent: { color: ACCENT, fontWeight: '700' },

  primaryButton: {
    backgroundColor: NAVY,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  cancelText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: DECLINE_RED,
  },
});