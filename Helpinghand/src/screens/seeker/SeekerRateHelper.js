import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { reviewService } from '../../services/reviewService';
import { helpRequestService } from '../../services/helpRequestService';
import { useAuth } from '../../providers/AuthProvider';

const SeekerRateHelper = ({ route, navigation }) => {
  const { targetUserId, requestId, helperName = 'Helper' } = route?.params || {};
  const { profile } = useAuth();
  const [rating, setRating] = useState(0);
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
            role: 'seeker', // seeker rating helper
        });

        // Update the request to mark it as reviewed
        if (requestId) {
            await helpRequestService.updateHelpRequest(requestId, { isReviewed: true });
        }

        Alert.alert('Success', 'Thank you for your feedback!');
        navigation.navigate('SeekerDashboard');
    } catch (error) {
        console.error('Submit review error:', error);
        Alert.alert('Error', `Failed to submit review: ${error.message || 'Unknown error'}`);
    } finally {
        setLoading(false);
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity key={i} onPress={() => setRating(i)}>
          <Text style={[styles.starIcon, i <= rating ? styles.starFilled : styles.starEmpty]}>
            ★
          </Text>
        </TouchableOpacity>
      );
    }
    return stars;
  };

  return (
    <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                
                {/* Modal Container */}
                <View style={styles.modalContainer}>
                    
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
                            <Text style={styles.closeIcon}>✕</Text>
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Rate your experience</Text>
                        <TouchableOpacity style={styles.helpButton}>
                            <Text style={styles.helpIcon}>❓</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Helper Info */}
                    <View style={styles.helperInfoContainer}>
                        <View style={styles.avatarContainer}>
                            <View style={styles.avatarCircle}>
                                <Text style={styles.avatarText}>{helperName.substring(0,2).toUpperCase()}</Text>
                            </View>
                            <View style={styles.badgeContainer}>
                                <Text style={styles.badgeIcon}>🧰</Text>
                            </View>
                        </View>
                        <Text style={styles.helperName}>{helperName}</Text>
                        <Text style={styles.helperRole}>HELPER</Text>
                    </View>

                    {/* Rating Section */}
                    <View style={styles.ratingSection}>
                        <Text style={styles.ratingPrompt}>HOW WAS THE SERVICE?</Text>
                        <View style={styles.starsContainer}>
                            {renderStars()}
                        </View>
                    </View>

                    {/* Stats Progress Bars */}
                    <View style={styles.statsContainer}>
                        <View style={styles.statRow}>
                            <Text style={styles.statLabel}>5</Text>
                            <View style={styles.progressBarBackground}>
                                <View style={[styles.progressBarFill, { width: '85%' }]} />
                            </View>
                            <Text style={styles.statValue}>85%</Text>
                        </View>
                        <View style={styles.statRow}>
                            <Text style={styles.statLabel}>4</Text>
                            <View style={styles.progressBarBackground}>
                                <View style={[styles.progressBarFill, { width: '12%', backgroundColor: '#05313D' }]} />
                            </View>
                            <Text style={styles.statValue}>12%</Text>
                        </View>
                        <Text style={styles.statSubtitle}>Based on previous reviews</Text>
                    </View>

                    {/* Feedback Form */}
                    <View style={styles.feedbackSection}>
                        <Text style={styles.feedbackLabel}>
                            Feedback <Text style={styles.optionalText}>(Optional)</Text>
                        </Text>
                        <TextInput
                            style={styles.feedbackInput}
                            multiline
                            numberOfLines={4}
                            placeholder={`Tell us more about the help you received from ${helperName}...`}
                            placeholderTextColor="#6E7A8E"
                            value={feedback}
                            onChangeText={setFeedback}
                            textAlignVertical="top"
                        />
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
                          <Text style={styles.submitButtonText}>SUBMIT REVIEW</Text>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.footerDisclaimer}>
                        By submitting, you help the Helping Hands{'\n'}community grow safer and more reliable.
                    </Text>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Deep dark blue background
    justifyContent: 'center',
    padding: 20,
  },
  scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
  },
  modalContainer: {
    backgroundColor: '#0A0F1A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1E2532',
    padding: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  closeButton: {
    padding: 5,
  },
  closeIcon: {
    fontSize: 20,
    color: '#8E9EAF',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  helpButton: {
    padding: 5,
  },
  helpIcon: {
      fontSize: 20,
      color: '#8E9EAF',
  },
  helperInfoContainer: {
      alignItems: 'center',
      marginBottom: 35,
  },
  avatarContainer: {
      position: 'relative',
      marginBottom: 15,
  },
  avatarCircle: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: '#E2E8F0',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: '#00E5FF',
  },
  avatarText: {
      fontSize: 55,
  },
  badgeContainer: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: '#00E5FF',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: '#0A0F1A',
  },
  badgeIcon: {
      fontSize: 14,
  },
  helperName: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 6,
  },
  helperRole: {
      color: '#00E5FF',
      fontSize: 12,
      fontWeight: 'bold',
      letterSpacing: 1.5,
  },
  ratingSection: {
      alignItems: 'center',
      marginBottom: 30,
  },
  ratingPrompt: {
      color: '#8E9EAF',
      fontSize: 14,
      fontWeight: '600',
      letterSpacing: 2,
      marginBottom: 15,
  },
  starsContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 15, // Might need margin horizontal on children for older RN versions
  },
  starIcon: {
      fontSize: 35,
      marginHorizontal: 8,
  },
  starFilled: {
      color: '#00E5FF',
      textShadowColor: 'rgba(0, 229, 255, 0.4)',
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 10,
  },
  starEmpty: {
      color: '#1E2532',
  },
  statsContainer: {
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: '#1E2532',
      paddingVertical: 20,
      marginBottom: 30,
  },
  statRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
  },
  statLabel: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: 'bold',
      width: 25,
  },
  progressBarBackground: {
      flex: 1,
      height: 8,
      backgroundColor: '#1E2532',
      borderRadius: 4,
      marginHorizontal: 15,
      overflow: 'hidden',
  },
  progressBarFill: {
      height: '100%',
      backgroundColor: '#00E5FF',
      borderRadius: 4,
  },
  statValue: {
      color: '#8E9EAF',
      fontSize: 14,
      width: 35,
      textAlign: 'right',
  },
  statSubtitle: {
      color: '#6E7A8E',
      fontSize: 11,
      textAlign: 'center',
      marginTop: 10,
  },
  feedbackSection: {
      marginBottom: 30,
  },
  feedbackLabel: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: 'bold',
      marginBottom: 12,
  },
  optionalText: {
      color: '#6E7A8E',
      fontWeight: 'normal',
  },
  feedbackInput: {
      backgroundColor: '#101520',
      borderWidth: 1,
      borderColor: '#1E2532',
      borderRadius: 16,
      color: '#FFFFFF',
      padding: 18,
      fontSize: 15,
      minHeight: 120,
      lineHeight: 22,
  },
  submitButton: {
      backgroundColor: '#00E5FF',
      paddingVertical: 18,
      borderRadius: 16,
      alignItems: 'center',
      marginBottom: 20,
      shadowColor: '#00E5FF',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 5,
  },
  submitButtonText: {
      color: '#050A13',
      fontSize: 16,
      fontWeight: 'bold',
      letterSpacing: 1,
  },
  footerDisclaimer: {
      color: '#6E7A8E',
      fontSize: 11,
      textAlign: 'center',
      lineHeight: 16,
  },
});

export default SeekerRateHelper;
