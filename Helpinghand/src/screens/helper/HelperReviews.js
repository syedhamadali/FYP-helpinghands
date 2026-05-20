import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '../../providers/AuthProvider';

const HelperReviews = ({ navigation }) => {
  const { profile } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const snapshot = await firestore()
          .collection('reviews')
          .where('targetUserId', '==', profile.id)
          .orderBy('createdAt', 'desc')
          .get();

        const reviewData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setReviews(reviewData);
      } catch (error) {
        console.error('Error fetching reviews:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [profile.id]);

  const renderReviewItem = ({ item }) => (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewerInfo}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{item.reviewerName?.[0] || 'S'}</Text>
          </View>
          <View>
            <Text style={styles.reviewerName}>{item.reviewerName || 'Anonymous Seeker'}</Text>
            <Text style={styles.reviewDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>★ {item.rating}</Text>
        </View>
      </View>
      <Text style={styles.feedbackText}>{item.feedback || 'No written feedback provided.'}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Ratings & Reviews</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#00E5FF" />
        </View>
      ) : (
        <FlatList
          data={reviews}
          renderItem={renderReviewItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.statsHeader}>
              <View style={styles.mainRatingContainer}>
                <Text style={styles.mainRatingValue}>{profile.rating?.toFixed(1) || '0.0'}</Text>
                <Text style={styles.mainRatingLabel}>Overall Rating</Text>
              </View>
              <View style={styles.statsDivider} />
              <View style={styles.totalReviewsContainer}>
                <Text style={styles.totalReviewsValue}>{profile.totalReviews || 0}</Text>
                <Text style={styles.totalReviewsLabel}>Total Reviews</Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>⭐</Text>
              <Text style={styles.emptyText}>No reviews yet.</Text>
              <Text style={styles.emptySubText}>Reviews from seekers will appear here once you complete tasks.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050A13' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
  },
  backButton: { padding: 5 },
  backIcon: { fontSize: 22, color: '#FFFFFF' },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 20 },
  statsHeader: {
    flexDirection: 'row',
    backgroundColor: '#161B22',
    borderRadius: 16,
    padding: 20,
    marginBottom: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  mainRatingContainer: { flex: 1, alignItems: 'center' },
  mainRatingValue: { color: '#00E5FF', fontSize: 32, fontWeight: 'bold' },
  mainRatingLabel: { color: '#8E9EAF', fontSize: 12, marginTop: 5 },
  statsDivider: { width: 1, height: 40, backgroundColor: '#1E2532' },
  totalReviewsContainer: { flex: 1, alignItems: 'center' },
  totalReviewsValue: { color: '#FFFFFF', fontSize: 32, fontWeight: 'bold' },
  totalReviewsLabel: { color: '#8E9EAF', fontSize: 12, marginTop: 5 },
  reviewCard: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reviewerInfo: { flexDirection: 'row', alignItems: 'center' },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#FFFFFF', fontWeight: 'bold' },
  reviewerName: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  reviewDate: { color: '#8E9EAF', fontSize: 12, marginTop: 2 },
  ratingBadge: {
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: { color: '#00E5FF', fontSize: 12, fontWeight: 'bold' },
  feedbackText: { color: '#A0AABF', fontSize: 14, lineHeight: 20 },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyIcon: { fontSize: 50, marginBottom: 20, opacity: 0.3 },
  emptyText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  emptySubText: { color: '#8E9EAF', fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
});

export default HelperReviews;
