import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, SafeAreaView,
  ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { db, collections } from '../../firebase/firebaseConfig';

const formatDate = (ts) => {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

const BADGE_MAP = {
  verified:   { label: 'Verified',    color: '#00C853', bg: 'rgba(0,200,83,0.12)',   icon: '✅' },
  pending:    { label: 'Pending',     color: '#FFD600', bg: 'rgba(255,214,0,0.12)',  icon: '⏳' },
  unverified: { label: 'Unverified',  color: '#FF3D00', bg: 'rgba(255,61,0,0.12)',   icon: '❌' },
  suspended:  { label: 'Suspended',   color: '#FF6D00', bg: 'rgba(255,109,0,0.12)',  icon: '🚫' },
};

const StatusBadge = ({ status }) => {
  const cfg = BADGE_MAP[status] || BADGE_MAP.unverified;
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.color }]}>
      <Text style={styles.badgeIcon}>{cfg.icon}</Text>
      <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
};

const HelperVerification = ({ navigation }) => {
  const [helpers, setHelpers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = db
      .collection(collections.users)
      .where('role', '==', 'helper')
      .onSnapshot(
        (snap) => {
          const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          // Sort: verified first
          data.sort((a, b) => {
            const order = { verified: 0, pending: 1, unverified: 2, suspended: 3 };
            return (order[a.verificationStatus] ?? 2) - (order[b.verificationStatus] ?? 2);
          });
          setHelpers(data);
          setLoading(false);
        },
        (err) => {
          console.warn('HelperVerification error:', err);
          setLoading(false);
        },
      );
    return () => unsub();
  }, []);

  const verified   = helpers.filter((h) => h.verificationStatus === 'verified').length;
  const pending    = helpers.filter((h) => h.verificationStatus === 'pending').length;

  const renderItem = ({ item }) => {
    const initials = (item.name || 'H').split(' ').map((w) => w[0]).join('').substring(0, 2).toUpperCase();
    const status   = item.verificationStatus || 'unverified';
    return (
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.helperName}>{item.name || 'Helper'}</Text>
          <Text style={styles.helperMeta}>
            {item.specialization || item.helpTypes?.[0] || 'General'}
            {item.createdAt ? `  ·  Joined ${formatDate(item.createdAt)}` : ''}
          </Text>
          {item.rating != null && (
            <Text style={styles.ratingText}>⭐ {Number(item.rating).toFixed(1)}  ({item.totalReviews || 0} reviews)</Text>
          )}
        </View>
        <StatusBadge status={status} />
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.statsRow}>
      <View style={styles.statBox}>
        <Text style={styles.statNum}>{helpers.length}</Text>
        <Text style={styles.statLbl}>Total Helpers</Text>
      </View>
      <View style={[styles.statBox, styles.statBoxMid]}>
        <Text style={[styles.statNum, { color: '#00C853' }]}>{verified}</Text>
        <Text style={styles.statLbl}>Verified</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={[styles.statNum, { color: '#FFD600' }]}>{pending}</Text>
        <Text style={styles.statLbl}>Pending</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Helper Verification</Text>
        <View style={{ width: 36 }} />
      </View>

      {loading ? (
        <View style={styles.centered}><ActivityIndicator size="large" color="#00E5FF" /></View>
      ) : (
        <FlatList
          data={helpers}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No Helpers Found</Text>
              <Text style={styles.emptySubtitle}>No helpers are registered yet.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#050A13' },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#161B22' },
  backBtn:     { padding: 6 },
  backIcon:    { fontSize: 24, color: '#FFFFFF' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  listContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 80 },

  statsRow:    { flexDirection: 'row', marginBottom: 20, gap: 10 },
  statBox:     { flex: 1, backgroundColor: '#0A121D', borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#161B22' },
  statBoxMid:  { borderColor: '#00C853' },
  statNum:     { fontSize: 26, fontWeight: '800', color: '#00E5FF' },
  statLbl:     { color: '#5D6B7E', fontSize: 12, marginTop: 4 },

  card:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0A121D', borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#161B22', gap: 12 },
  avatar:      { width: 48, height: 48, borderRadius: 24, backgroundColor: '#05313D', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#00E5FF' },
  avatarText:  { color: '#00E5FF', fontSize: 16, fontWeight: '800' },
  helperName:  { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  helperMeta:  { color: '#5D6B7E', fontSize: 12, marginTop: 2 },
  ratingText:  { color: '#8E9EAF', fontSize: 12, marginTop: 3 },

  badge:       { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, borderWidth: 1, gap: 4 },
  badgeIcon:   { fontSize: 11 },
  badgeText:   { fontSize: 11, fontWeight: '700' },

  centered:    { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyState:  { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyIcon:   { fontSize: 52 },
  emptyTitle:  { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  emptySubtitle: { color: '#5D6B7E', fontSize: 14 },
});

export default HelperVerification;
