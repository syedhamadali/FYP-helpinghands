import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, SafeAreaView,
  ActivityIndicator, TouchableOpacity, Platform,
} from 'react-native';
import { db, collections } from '../../firebase/firebaseConfig';
import { useAuth } from '../../providers/AuthProvider';

// ─── helpers ────────────────────────────────────────────────────────────────
const formatDate = (ts) => {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

const StarRow = ({ count, filled }) => (
  <View style={styles.starRow}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Text key={i} style={[styles.starIcon, i <= count ? (filled ? styles.starFilled : styles.starHalf) : styles.starEmpty]}>
        ★
      </Text>
    ))}
  </View>
);

const RatingBar = ({ label, pct }) => (
  <View style={styles.barRow}>
    <Text style={styles.barLabel}>{label}★</Text>
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${pct}%` }]} />
    </View>
    <Text style={styles.barPct}>{Math.round(pct)}%</Text>
  </View>
);

// ─── component ───────────────────────────────────────────────────────────────
const SeekerMyRatings = ({ navigation }) => {
  const { profile } = useAuth();
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(true);

  // Real-time subscription: reviews WHERE reviewerId == current user
  useEffect(() => {
    if (!profile?.id) return;
    const unsub = db
      .collection(collections.reviews)
      .where('reviewerId', '==', profile.id)
      .orderBy('createdAt', 'desc')
      .onSnapshot(
        (snap) => {
          const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setReviews(data);
          setLoading(false);
        },
        (err) => {
          console.warn('SeekerMyRatings subscription error:', err);
          setLoading(false);
        },
      );
    return () => unsub();
  }, [profile?.id]);

  // ── derived stats ──────────────────────────────────────────────────────────
  const total   = reviews.length;
  const average = total
    ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / total).toFixed(1)
    : '—';

  const countByStars = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    pct : total ? (reviews.filter((r) => r.rating === s).length / total) * 100 : 0,
  }));

  // ── render ─────────────────────────────────────────────────────────────────
  const renderReview = ({ item }) => (
    <View style={styles.reviewCard}>
      {/* avatar + name */}
      <View style={styles.reviewHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(item.helperName || 'H').substring(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.helperName}>{item.helperName || 'Helper'}</Text>
          <Text style={styles.reviewDate}>{formatDate(item.createdAt)}</Text>
        </View>
        {/* stars badge */}
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingBadgeStar}>★</Text>
          <Text style={styles.ratingBadgeValue}>{item.rating ?? '—'}</Text>
        </View>
      </View>

      {/* stars */}
      <StarRow count={item.rating ?? 0} filled />

      {/* feedback text */}
      {!!item.feedback && (
        <Text style={styles.feedbackText}>"{item.feedback}"</Text>
      )}

      {/* category tag */}
      {!!item.category && (
        <View style={styles.categoryTag}>
          <Text style={styles.categoryTagText}>{item.category}</Text>
        </View>
      )}
    </View>
  );

  const renderHeader = () => (
    <>
      {/* Summary card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryLeft}>
          <Text style={styles.avgScore}>{average}</Text>
          <StarRow count={Math.round(Number(average) || 0)} filled />
          <Text style={styles.totalText}>
            {total} review{total !== 1 ? 's' : ''} given
          </Text>
        </View>
        <View style={styles.summaryRight}>
          {countByStars.map(({ star, pct }) => (
            <RatingBar key={star} label={star} pct={pct} />
          ))}
        </View>
      </View>

      <Text style={styles.sectionLabel}>YOUR REVIEWS</Text>
    </>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>⭐</Text>
      <Text style={styles.emptyTitle}>No Reviews Yet</Text>
      <Text style={styles.emptySubtitle}>
        Reviews you leave for helpers will appear here after completing a request.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Ratings & Reviews</Text>
        <View style={{ width: 36 }} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#00E5FF" />
        </View>
      ) : (
        <FlatList
          data={reviews}
          keyExtractor={(item) => item.id}
          renderItem={renderReview}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={[
            styles.listContent,
            reviews.length === 0 && { flex: 1 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

// ─── styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#050A13' },

  // header
  header:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#161B22' },
  backBtn:       { padding: 6 },
  backIcon:      { fontSize: 24, color: '#FFFFFF' },
  headerTitle:   { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },

  // list
  listContent:   { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100 },

  // summary
  summaryCard:   { flexDirection: 'row', backgroundColor: '#0A121D', borderRadius: 18, padding: 18, marginBottom: 24, borderWidth: 1, borderColor: '#161B22', gap: 16 },
  summaryLeft:   { alignItems: 'center', justifyContent: 'center', minWidth: 90 },
  avgScore:      { fontSize: 52, fontWeight: '800', color: '#00E5FF', lineHeight: 58 },
  totalText:     { color: '#5D6B7E', fontSize: 12, marginTop: 6 },
  summaryRight:  { flex: 1, justifyContent: 'center', gap: 6 },

  // bar
  barRow:        { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barLabel:      { color: '#8E9EAF', fontSize: 12, width: 20, textAlign: 'right' },
  barTrack:      { flex: 1, height: 7, backgroundColor: '#1E2532', borderRadius: 4, overflow: 'hidden' },
  barFill:       { height: '100%', backgroundColor: '#00E5FF', borderRadius: 4 },
  barPct:        { color: '#5D6B7E', fontSize: 11, width: 32, textAlign: 'right' },

  // section label
  sectionLabel:  { color: '#00E5FF', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 10 },

  // review card
  reviewCard:    { backgroundColor: '#0A121D', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#161B22' },
  reviewHeader:  { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 12 },
  avatar:        { width: 44, height: 44, borderRadius: 22, backgroundColor: '#05313D', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#00E5FF' },
  avatarText:    { color: '#00E5FF', fontSize: 16, fontWeight: '800' },
  helperName:    { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  reviewDate:    { color: '#5D6B7E', fontSize: 12, marginTop: 2 },
  ratingBadge:   { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,229,255,0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 3 },
  ratingBadgeStar: { color: '#00E5FF', fontSize: 14 },
  ratingBadgeValue: { color: '#00E5FF', fontSize: 14, fontWeight: '800' },
  feedbackText:  { color: '#8E9EAF', fontSize: 13, lineHeight: 20, marginTop: 10, fontStyle: 'italic' },
  categoryTag:   { alignSelf: 'flex-start', marginTop: 10, backgroundColor: '#1E2532', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  categoryTagText: { color: '#5D6B7E', fontSize: 11, fontWeight: '600' },

  // stars
  starRow:       { flexDirection: 'row', gap: 3, marginTop: 4 },
  starIcon:      { fontSize: 16 },
  starFilled:    { color: '#00E5FF' },
  starHalf:      { color: '#FFD600' },
  starEmpty:     { color: '#1E2532' },

  // states
  centered:      { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyState:    { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingTop: 60, gap: 12 },
  emptyIcon:     { fontSize: 56 },
  emptyTitle:    { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  emptySubtitle: { color: '#5D6B7E', fontSize: 14, textAlign: 'center', lineHeight: 22 },
});

export default SeekerMyRatings;
