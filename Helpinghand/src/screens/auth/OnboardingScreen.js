import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  FlatList, 
  Dimensions, 
  Image,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const onboardingData = [
  {
    id: '1',
    title: 'Find Help Near You',
    description: 'Quickly connect with trusted helpers in your area when you need support.',
    image: 'https://cdn-icons-png.flaticon.com/512/3063/3063822.png',
    buttonText: 'Next',
    type: 'card',
  },
  {
    id: '2',
    title: 'Safe & Trusted Community',
    description: 'Verified users, secure interactions, and a reliable support system you can trust.',
    image: 'https://cdn-icons-png.flaticon.com/512/1162/1162947.png',
    buttonText: 'Next',
    type: 'card',
  },
  {
    id: '3',
    title: 'HELPING HANDS',
    description: 'EMPOWERING COMMUNITIES',
    image: '🤝',
    buttonText: 'GET STARTED',
    type: 'full',
  },
];

const OnboardingScreen = ({ onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const handleNext = async () => {
    if (currentIndex < onboardingData.length - 1) {
      flatListRef.current.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      await handleSkip();
    }
  };

  const handleSkip = async () => {
    try {
      await AsyncStorage.setItem('@hasOnboarded', 'true');
      if (onFinish) {
        onFinish();
      }
    } catch (error) {
      console.warn('Error saving onboarding state:', error);
      if (onFinish) {
        onFinish();
      }
    }
  };

  const renderItem = ({ item }) => {
    if (item.type === 'full') {
      return (
        <View style={styles.fullPage}>
          <View style={styles.fullContent}>
            <View style={styles.largeIconContainer}>
               <Image
                 source={require('../../assets/images/hand.image.png')}
                 style={styles.largeHandImage}
                 resizeMode="contain"
               />
            </View>
            <Text style={styles.fullTitle}>{item.title}</Text>
            <Text style={styles.fullSubtitle}>{item.description}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.page}>
        <View style={styles.card}>
          <View style={styles.imageWrapper}>
             <View style={styles.imageContainer}>
              <Image 
                  source={{ uri: item.image }} 
                  style={styles.image} 
                  resizeMode="contain"
              />
              </View>
          </View>
          
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
          
          <View style={styles.pagination}>
            {onboardingData.map((_, index) => (
              <View 
                key={index} 
                style={[
                  styles.dot, 
                  currentIndex === index ? styles.activeDot : styles.inactiveDot
                ]} 
              />
            ))}
          </View>
        </View>
      </View>
    );
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        {onboardingData[currentIndex].type !== 'full' && (
          <>
            <Text style={styles.headerTitle}>Helping Hands</Text>
            <TouchableOpacity onPress={handleSkip}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={onboardingData}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        scrollEnabled={onboardingData[currentIndex].type !== 'full'} // Optional: disable swipe on last page
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        keyExtractor={(item) => item.id}
      />

      {/* Footer Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.button, 
            onboardingData[currentIndex].type === 'full' && styles.fullButton
          ]} 
          onPress={handleNext}
        >
          <Text style={[
            styles.buttonText,
            onboardingData[currentIndex].type === 'full' && styles.fullButtonText
          ]}>
            {onboardingData[currentIndex].buttonText}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 40,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  skipText: {
    fontSize: 16,
    color: '#8E9EAF',
    fontWeight: '500',
  },
  page: {
    width: width,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: width * 0.88,
    backgroundColor: '#0F172A',
    borderRadius: 40,
    paddingVertical: 40,
    paddingHorizontal: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 15,
  },
  imageWrapper: {
    width: 220,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  imageContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 110,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 8,
    borderColor: '#1E293B',
  },
  image: {
    width: '60%',
    height: '60%',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 40,
  },
  description: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#334155',
  },
  activeDot: {
    width: 24,
    backgroundColor: '#3B82F6',
  },
  footer: {
    paddingHorizontal: 30,
    paddingBottom: 50,
  },
  button: {
    width: '100%',
    height: 65,
    backgroundColor: '#3B82F6',
    borderRadius: 32.5,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  fullPage: {
    width: width,
    height: height * 0.7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullContent: {
    alignItems: 'center',
  },
  largeIconContainer: {
    marginBottom: 60,
  },
  largeHandImage: {
    width: 200,
    height: 200,
  },
  fullTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#00E5FF',
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 10,
  },
  fullSubtitle: {
    fontSize: 14,
    color: '#8E9EAF',
    letterSpacing: 2,
    textAlign: 'center',
  },
  fullButton: {
    backgroundColor: '#00E5FF',
    height: 70,
    borderRadius: 15,
  },
  fullButtonText: {
    color: '#000000',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1,
  },
});

export default OnboardingScreen;
