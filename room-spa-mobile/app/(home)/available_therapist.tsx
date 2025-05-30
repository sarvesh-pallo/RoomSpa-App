import React, { useState, useEffect } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Therapist } from '../../services/therapistSearchService';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  duration: string;
}

interface TherapistUI extends Therapist {
  time?: string;
  rating?: number;
  profession?: string;
}

const AvailableTherapistScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [therapists, setTherapists] = useState<TherapistUI[]>([]);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [selectedTherapist, setSelectedTherapist] = useState<TherapistUI | null>(null);
  const [showTherapistModal, setShowTherapistModal] = useState<boolean>(false);
  useEffect(() => {
    try {
      const therapistsData: TherapistUI[] = JSON.parse(params.therapists as string);
      const servicesData: Service[] = JSON.parse(params.services as string);
      const totalAmount = parseFloat(params.total as string);
      
      const enhancedTherapists = therapistsData.map(therapist => ({
        ...therapist,
        time: `${Math.round(therapist.distance * 5)}mins away`,
        rating: 4.5 + Math.random() * 0.5,
        profession: getTherapistProfession(Object.keys(therapist.services))
      }));
      
      setTherapists(enhancedTherapists);
      setSelectedServices(servicesData);
      setTotal(totalAmount);
    } catch (error) {
      console.error('Error parsing params:', error);
    }
  }, [params]);
    const getTherapistProfession = (services: string[]): string => {
    if (services.some(s => s.toLowerCase().includes('massage'))) {
      return 'Massage Therapist';
    } else if (services.some(s => s.toLowerCase().includes('yoga'))) {
      return 'Yoga Instructor';
    } else if (services.some(s => s.toLowerCase().includes('physical'))) {
      return 'Physical Therapist';
    } else {
      return 'Wellness Professional';
    }
  };

  const handleTherapistPress = (therapist: TherapistUI) => {
    setSelectedTherapist(therapist);
    setShowTherapistModal(true);
  };
  const handleBookNow = (therapist: TherapistUI) => {
    setShowTherapistModal(false);
    
    router.push({
      pathname: '/(home)/booking_confirmation',
      params: {
        therapist: JSON.stringify(therapist),
        services: params.services as string,
        total: params.total as string,
        selectedDate: params.selectedDate as string,
        fromTime: params.fromTime as string,
        toTime: params.toTime as string
      }
    });
  };

  const renderTherapistItem = ({ item }: { item: TherapistUI }) => {
    return (
      <TouchableOpacity
        style={styles.therapistCard}
        onPress={() => handleTherapistPress(item)}
      >
        <Image 
          source={typeof item.image === 'string' ? { uri: item.image } : item.image}
          style={styles.therapistImage} 
        />
        <View style={styles.therapistInfo}>
          <Text style={styles.therapistName}>{item.name}</Text>
          <Text style={styles.therapistProfession}>{item.profession || 'Wellness Professional'}</Text>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>{item.rating?.toFixed(1) || '4.8'}</Text>
          </View>
          <Text style={styles.distanceText}>{item.distance.toFixed(1)}km • {item.time}</Text>
        </View>
        <TouchableOpacity 
          style={styles.bookButton}
          onPress={() => handleBookNow(item)}
        >
          <Text style={styles.bookButtonText}>Book</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderTherapistModal = () => {
    if (!selectedTherapist) return null;
    
    return (
      <Modal
        visible={showTherapistModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTherapistModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowTherapistModal(false)}
            >
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            
            <View style={styles.modalHeader}>
              <Image 
                source={typeof selectedTherapist.image === 'string' ? 
                  { uri: selectedTherapist.image } : selectedTherapist.image}
                style={styles.modalImage} 
              />
              <View style={styles.modalHeaderInfo}>
                <Text style={styles.modalName}>{selectedTherapist.name}</Text>
                <Text style={styles.modalProfession}>
                  {selectedTherapist.profession || 'Wellness Professional'}
                </Text>
                <View style={styles.modalRating}>
                  <Ionicons name="star" size={18} color="#FFD700" />
                  <Text style={styles.modalRatingText}>
                    {selectedTherapist.rating?.toFixed(1) || '4.8'}
                  </Text>
                </View>
              </View>
            </View>
            
            <View style={styles.modalDetails}>
              <View style={styles.detailItem}>
                <Ionicons name="location-outline" size={20} color="#666" />
                <Text style={styles.detailText}>{selectedTherapist.address}</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="time-outline" size={20} color="#666" />
                <Text style={styles.detailText}>
                  {selectedTherapist.distance.toFixed(1)}km • {selectedTherapist.time}
                </Text>
              </View>
              
              <Text style={styles.sectionTitle}>Services Offered</Text>
              {Object.entries(selectedTherapist.services).map(([service, price], index) => (
                <View key={index} style={styles.serviceItem}>
                  <Text style={styles.serviceText}>{service}</Text>
                  <Text style={styles.priceText}>THB {price}</Text>
                </View>
              ))}
            </View>
            
            <TouchableOpacity 
              style={styles.modalBookButton}
              onPress={() => handleBookNow(selectedTherapist)}
            >
              <Text style={styles.modalBookButtonText}>Book Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{ 
          headerShown: true,
          title: 'Available Therapists',
          headerStyle: {
            backgroundColor: '#FCF4FF',
          },
          headerTintColor: '#333',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }} 
      />
      <StatusBar style="dark" />

      <View style={styles.content}>
        {therapists.length > 0 ? (
          <>
            <View style={styles.header}>
              <Text style={styles.title}>
                {therapists.length} Therapist{therapists.length !== 1 ? 's' : ''} Available
              </Text>
              <Text style={styles.subtitle}>
                {params.selectedDate} • {params.fromTime} - {params.toTime}
              </Text>
            </View>

            <FlatList
              data={therapists}
              renderItem={renderTherapistItem}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            />
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Image
              source={require('../../assets/images/no-data-found.png')}
              style={styles.emptyImage}
              resizeMode="contain"
            />
            <Text style={styles.emptyTitle}>No Therapists Found</Text>
            <Text style={styles.emptySubtitle}>
              We couldn't find any therapists available for your selected services and time.
            </Text>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {renderTherapistModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCF4FF',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  list: {
    paddingBottom: 20,
  },
  therapistCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
  },
  therapistImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  therapistInfo: {
    flex: 1,
    marginLeft: 12,
  },
  therapistName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  therapistProfession: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 4,
  },
  distanceText: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  bookButton: {
    backgroundColor: '#8D45FA',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  bookButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyImage: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#8D45FA',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },  backButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  modalHeaderInfo: {
    marginLeft: 16,
    flex: 1,
  },
  modalName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalProfession: {
    fontSize: 16,
    color: '#666',
    marginTop: 2,
  },
  modalRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  modalRatingText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 4,
  },  modalDetails: {
    marginBottom: 20,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
    marginBottom: 12,
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  serviceText: {
    fontSize: 16,
    color: '#333',
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBookButton: {
    backgroundColor: '#8D45FA',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  modalBookButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
});

export default AvailableTherapistScreen;