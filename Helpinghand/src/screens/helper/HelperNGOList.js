import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Image } from 'react-native';

const NGOs = [
  { id: '1', name: 'Red Cross Society', type: 'Emergency Response', location: 'Global', logo: '🏥' },
  { id: '2', name: 'Save the Children', type: 'Child Welfare', location: 'International', logo: '👶' },
  { id: '3', name: 'World Food Programme', type: 'Hunger Relief', location: 'Global', logo: '🌾' },
  { id: '4', name: 'Habitat for Humanity', type: 'Housing', location: 'International', logo: '🏠' },
  { id: '5', name: 'Local Community Shelter', type: 'Local Support', location: 'Downtown', logo: '🤝' },
];

const HelperNGOList = ({ navigation }) => {
  const renderItem = ({ item }) => (
    <View style={styles.ngoCard}>
      <View style={styles.ngoInfo}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoIcon}>{item.logo}</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.ngoName}>{item.name}</Text>
          <Text style={styles.ngoType}>{item.type} • {item.location}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.contactButton}>
        <Text style={styles.contactButtonText}>Contact</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verified NGOs</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={NGOs}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.description}>
            We partner with these organizations to provide better assistance to our community. You can reach out to them for specialized support.
          </Text>
        }
      />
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
  listContent: { padding: 20 },
  description: { color: '#8E9EAF', fontSize: 14, marginBottom: 20, lineHeight: 22 },
  ngoCard: {
    backgroundColor: '#161B22',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  ngoInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  logoContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#0D1520',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  logoIcon: { fontSize: 24 },
  textContainer: { flex: 1 },
  ngoName: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  ngoType: { color: '#8E9EAF', fontSize: 12, marginTop: 4 },
  contactButton: {
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#00E5FF',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  contactButtonText: { color: '#00E5FF', fontSize: 12, fontWeight: 'bold' },
});

export default HelperNGOList;
