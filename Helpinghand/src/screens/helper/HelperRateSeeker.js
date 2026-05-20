import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { reviewService } from '../../services/reviewService';
import { useAuth } from '../../providers/AuthProvider';

const HelperRateSeeker = ({ route, navigation }) => {
  const { targetUserId, requestId, seekerName = 'Seeker' } = route?.params || {};
  const { profile } = useAuth();
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
        Alert.alert('Error', 'Please select a rating');
        return;
    }
    if (!profile || !targetUserId) {
        Alert.alert('Error', 'Missing user information to submit rating.');
        return;
    }
    
    setLoading(true);
    try {
        await reviewService.createReview({
            reviewerId: profile.id,
            targetUserId,
            requestId,
            rating,
            feedback,
            role: 'helper', // helper rating seeker
        });
        Alert.alert('Success', 'Thank you for your feedback!');
        navigation.navigate('HelperDashboard');
    } catch (error) {
        console.error('Submit review error:', error);
        Alert.alert('Error', 'Failed to submit review');
    } finally {
        setLoading(false);
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
        const isSelected = rating >= i;
        const isCurrent = rating === i;
      stars.push(
        <View key={i} style={styles.starContainer}>
            <TouchableOpacity 
                style={[
                    styles.starButton, 
                    isSelected && styles.starButtonSelected,
                    isCurrent && styles.starButtonCurrent
                ]}
                onPress={() => setRating(i)}
            >
            <Text style={[
                styles.starIcon, 
                isSelected && styles.starIconSelected,
                isCurrent && styles.starIconCurrent
            ]}>
                {isSelected ? '★' : '☆'}
            </Text>
            </TouchableOpacity>
            <Text style={[styles.starLabel, isCurrent && styles.starLabelCurrent]}>{i}</Text>
        </View>
      );
    }
    return stars;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rate Experience</Text>
        <View style={{ width: 38 }} /> {/* Placeholder for balance */}
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* User Profile Info */}
          <View style={styles.profileSection}>
            <View style={styles.avatarOutline}>
              {/* Fallback avatar visual */}
              <View style={styles.photoCircle}>
                 <Text style={styles.photoFallback}>{seekerName.substring(0, 2).toUpperCase()}</Text>
              </View>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedIcon}>✓</Text>
              </View>
            </View>
            
            <Text style={styles.userName}>{seekerName}</Text>
            <View style={styles.categoryBadgeRow}>
                <Text style={styles.categoryIcon}>🤝</Text>
                <Text style={styles.categoryName}>SEEKER</Text>
            </View>
          </View>

          {/* Rating Card */}
          <View style={styles.ratingCard}>
            <Text style={styles.ratingPrompt}>How would you rate the experience?</Text>
            <View style={styles.starsRow}>
              {renderStars()}
            </View>
          </View>

          {/* Feedback Section */}
          <View style={styles.feedbackSection}>
            <Text style={styles.sectionHeader}>OPTIONAL FEEDBACK</Text>
            <View style={styles.feedbackInputContainer}>
                <TextInput
                    style={styles.feedbackInput}
                    placeholder={`Tell us about your experience with ${seekerName}...`}
                    placeholderTextColor="#6e7a8e"
                    value={feedback}
                    onChangeText={setFeedback}
                    multiline
                    textAlignVertical="top"
                />
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#050A13" />
            ) : (
              <Text style={styles.submitButtonText}>SUBMIT RATING ➢</Text>
            )}
          </TouchableOpacity>
          
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.activeNavIcon]}>🏠</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>🔍</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>♡</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>👤</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Deep dark blue background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
  },
  headerIconButton: {
    padding: 8,
  },
  headerIcon: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 40,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  avatarOutline: {
    position: 'relative',
    marginBottom: 15,
  },
  photoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4E6C71', // Fallback color fitting the design
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  photoFallback: {
    fontSize: 60,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 5,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#050A13',
  },
  verifiedIcon: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  categoryBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 14,
    color: '#00E5FF',
    marginRight: 6,
  },
  categoryName: {
    color: '#00E5FF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  ratingCard: {
    backgroundColor: '#101520',
    borderRadius: 12,
    paddingVertical: 25,
    paddingHorizontal: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E2532',
    marginBottom: 35,
  },
  ratingPrompt: {
    color: '#8E9EAF',
    fontSize: 16,
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  starContainer: {
    alignItems: 'center',
  },
  starButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#161B22',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  starButtonSelected: {
    backgroundColor: '#0A2532', // Dark cyan tint
  },
  starButtonCurrent: {
    backgroundColor: '#00E5FF',
    borderWidth: 2,
    borderColor: '#00E5FF',
    // Glow effect
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  starIcon: {
    fontSize: 24,
    color: '#6e7a8e',
  },
  starIconSelected: {
    color: '#00E5FF',
  },
  starIconCurrent: {
    color: '#000000',
  },
  starLabel: {
    color: '#6e7a8e',
    fontSize: 12,
  },
  starLabelCurrent: {
    color: '#00E5FF',
    fontWeight: 'bold',
  },
  feedbackSection: {
    marginBottom: 35,
  },
  sectionHeader: {
    color: '#A0AABF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 15,
  },
  feedbackInputContainer: {
    backgroundColor: '#101520',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E2532',
    height: 120,
  },
  feedbackInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    padding: 15,
  },
  submitButton: {
    backgroundColor: '#00E5FF',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#050A13',
    paddingVertical: 15,
    paddingBottom: Platform.OS === 'ios' ? 30 : 15,
    borderTopWidth: 1,
    borderTopColor: '#161B22',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  navIcon: {
    fontSize: 24,
    color: '#6e7a8e',
  },
  activeNavIcon: {
    color: '#00E5FF',
  },
});

export default HelperRateSeeker;
