import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';

const UserVerification = ({ navigation, route }) => {
  const role = route?.params?.role || 'seeker';
  
  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const verificationSteps = [
    {
      id: 1,
      title: 'Phone verification',
      description: 'Verify your phone number',
      icon: '📱',
      status: 'VERIFIED',
      completed: true,
    },
    {
      id: 2,
      title: 'ID Verification',
      description: 'Upload your ID card or passport',
      icon: '🆔',
      status: 'Upload',
      completed: false,
    },
    {
      id: 3,
      title: 'Background check',
      description: 'Submit for security verification',
      icon: '📋',
      status: 'Submit',
      completed: false,
      recommended: true,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Icon */}
        <View style={styles.headerIconContainer}>
          <View style={styles.verificationBadge}>
            <Text style={styles.badgeIcon}>🛡️</Text>
          </View>
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>User Verification</Text>
          <Text style={styles.subtitle}>Verify your identity to unlock more features.</Text>
        </View>

        {/* Steps List */}
        <View style={styles.stepsContainer}>
          {verificationSteps.map((step) => (
            <View key={step.id} style={styles.stepCard}>
              <View style={styles.stepIconWrapper}>
                <Text style={styles.stepEmoji}>{step.icon}</Text>
              </View>
              <View style={styles.stepTextContent}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
              
              <View style={styles.actionContainer}>
                {step.recommended && (
                    <View style={styles.recommendedBadge}>
                        <Text style={styles.recommendedText}>RECOMMENDED</Text>
                    </View>
                )}
                <TouchableOpacity 
                    style={[
                        styles.stepButton, 
                        step.completed ? styles.buttonVerified : styles.buttonAction,
                        step.title === 'Background check' && styles.buttonSubmit
                    ]}
                >
                    <Text style={[styles.stepButtonText, step.completed && styles.textVerified]}>
                        {step.completed ? '✓ ' : ''}{step.status}
                    </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Tip Section */}
        <View style={styles.tipCard}>
          <Text style={styles.tipLabel}>Tip:</Text>
          <Text style={styles.tipText}>
            Verified users get more requests, unlock exclusive features, and build significantly higher trust within the community.
          </Text>
        </View>

        {/* Done/Skip Button (optional addition for flow) */}
        {navigation.canGoBack() && (
          <TouchableOpacity 
            style={styles.doneButton}
            onPress={handleGoBack}
          >
            <Text style={styles.doneButtonText}>Finish Setup</Text>
          </TouchableOpacity>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Deep dark blue background
  },
  scrollContent: {
    paddingHorizontal: 25,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
  },
  headerIconContainer: {
    width: 120,
    height: 120,
    marginBottom: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verificationBadge: {
    width: 90,
    height: 90,
    borderRadius: 25,
    backgroundColor: '#0A1E2A',
    borderWidth: 2,
    borderColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 20,
  },
  badgeIcon: {
    fontSize: 40,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#00E5FF',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 22,
  },
  stepsContainer: {
    width: '100%',
    marginBottom: 40,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0F1A',
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  stepIconWrapper: {
    width: 50,
    height: 50,
    backgroundColor: '#161B22',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#004C52',
  },
  stepEmoji: {
    fontSize: 22,
  },
  stepTextContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 12,
    color: '#8E9EAF',
  },
  actionContainer: {
      alignItems: 'flex-end',
  },
  recommendedBadge: {
    backgroundColor: '#00E5FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
    marginBottom: 8,
  },
  recommendedText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#000000',
  },
  stepButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 100,
  },
  buttonVerified: {
    backgroundColor: '#052A20',
    borderWidth: 1,
    borderColor: '#2D6B5F',
  },
  buttonAction: {
    backgroundColor: '#2962FF',
  },
  buttonSubmit: {
      backgroundColor: '#2962FF',
  },
  stepButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  textVerified: {
      color: '#00E5FF',
  },
  tipCard: {
    width: '100%',
    backgroundColor: 'rgba(0, 229, 255, 0.05)',
    borderRadius: 18,
    padding: 25,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.1)',
    marginBottom: 30,
  },
  tipLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00E5FF',
    marginBottom: 15,
  },
  tipText: {
    fontSize: 14,
    color: '#8E9EAF',
    lineHeight: 22,
  },
  doneButton: {
      width: '100%',
      paddingVertical: 18,
      borderRadius: 15,
      backgroundColor: '#00E5FF',
      alignItems: 'center',
      marginTop: 10,
  },
  doneButtonText: {
      color: '#000000',
      fontSize: 16,
      fontWeight: 'bold',
  }
});

export default UserVerification;
