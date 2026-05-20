import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';

const CommunityGuidelines = ({ navigation }) => {
  const guidelines = [
    {
      title: '1. Respect and Kindness',
      content: 'Treat everyone with dignity and respect. We have zero tolerance for harassment, hate speech, or discrimination.'
    },
    {
      title: '2. Safety First',
      content: 'Always prioritize your safety and the safety of others. Avoid dangerous situations and report any concerns immediately.'
    },
    {
      title: '3. Honesty and Integrity',
      content: 'Be honest about the help you can provide and your identity. Do not misrepresent yourself or the services you offer.'
    },
    {
      title: '4. Reliability',
      content: 'If you accept a help request, do your best to follow through. Communication is key if your situation changes.'
    },
    {
      title: '5. Privacy',
      content: 'Respect the privacy of others. Do not share personal information or photos without explicit consent.'
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Community Guidelines</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.intro}>
          Helping Hands is built on trust, empathy, and mutual support. By using our platform, you agree to follow these core principles.
        </Text>

        {guidelines.map((g, index) => (
          <View key={index} style={styles.guidelineCard}>
            <Text style={styles.guidelineTitle}>{g.title}</Text>
            <Text style={styles.guidelineContent}>{g.content}</Text>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Last Updated: May 2026</Text>
        </View>
      </ScrollView>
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
  scrollContent: { padding: 20 },
  intro: { color: '#A0AABF', fontSize: 15, lineHeight: 24, marginBottom: 30 },
  guidelineCard: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  guidelineTitle: { color: '#00E5FF', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  guidelineContent: { color: '#FFFFFF', fontSize: 14, lineHeight: 22 },
  footer: { alignItems: 'center', marginTop: 20, marginBottom: 30 },
  footerText: { color: '#4A5568', fontSize: 12 },
});

export default CommunityGuidelines;
