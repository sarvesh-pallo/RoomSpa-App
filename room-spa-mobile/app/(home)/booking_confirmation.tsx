import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  StyleSheet, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Therapist } from '../../services/therapistSearchService';
import { sendBookingRequest } from '../../services/bookingService';
import { combineDateTimeToISO } from '../../services/dateUtils';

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

const BookingConfirmationScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [therapist, setTherapist] = useState<TherapistUI | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [timeSlotFrom, setTimeSlotFrom] = useState('');
  const [timeSlotTo, setTimeSlotTo] = useState('');
  useEffect(() => {
    try {
      const therapistData: TherapistUI = JSON.parse(params.therapist as string);
      const servicesData: Service[] = JSON.parse(params.services as string);
      const total = parseFloat(params.total as string);
      
      setTherapist(therapistData);
      setServices(servicesData);
      setTotalAmount(total);
      setSelectedDate(params.selectedDate as string);
      setTimeSlotFrom(params.fromTime as string);
      setTimeSlotTo(params.toTime as string);
    } catch (error) {
      console.error('Error parsing booking data:', error);
      Alert.alert(
        'Error', 
        'Could not load booking details. Please try again.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    }
  }, [params]);

  const handleBack = () => {
    router.back();
  };

  const handleConfirmBooking = async () => {
    if (!therapist) return;
    
    setIsLoading(true);
      try {
      const timeFrom = combineDateTimeToISO(selectedDate, timeSlotFrom);
      const timeTo = combineDateTimeToISO(selectedDate, timeSlotTo);
      
      const serviceNames = services.map(service => service.name);
      
      const response = await sendBookingRequest({
        therapist_id: therapist.id,
        services: serviceNames,
        time_slot_from: timeFrom,
        time_slot_to: timeTo,
        latitude: therapist.latitude || 0,
        longitude: therapist.longitude || 0,
        address: therapist.address,
        distance: therapist.distance,
        total_amount: totalAmount,
        payment_method: 'cash'
      });
        if (response.success && response.data) {
        router.replace({
          pathname: '/(home)/waiting_therapist',
          params: {
            bookingId: response.data.id.toString(),
            therapistName: therapist.name
          }
        });
      } else {
        Alert.alert('Booking Failed', response.error || 'Failed to send booking request');
      }
    } catch (error) {
      console.error('Error confirming booking:', error);
      Alert.alert('Booking Error', 'An error occurred while confirming your booking. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!therapist) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8D45FA" />
        <Text style={styles.loadingText}>Loading booking details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          headerShown: false 
        }} 
      />
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBack}
        >
          <Ionicons name="chevron-back" size={24} color="#333" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Confirmation</Text>
      </View>
      
      <ScrollView style={styles.content}>
        <View style={styles.therapistCard}>
          <Image 
            source={typeof therapist.image === 'string' ? 
              { uri: therapist.image } : therapist.image}
            style={styles.therapistImage}
          />
          <View style={styles.therapistInfo}>
            <Text style={styles.therapistName}>{therapist.name}</Text>
            <Text style={styles.therapistProfession}>{therapist.profession || 'Massage Therapist'}</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.ratingText}>{therapist.rating?.toFixed(1) || '4.8'}</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={20} color="#666" />
            <Text style={styles.detailText}>Date: {selectedDate}</Text>
          </View>
          
          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={20} color="#666" />
            <Text style={styles.detailText}>Time: {timeSlotFrom} - {timeSlotTo}</Text>
          </View>
          
          <View style={styles.detailItem}>
            <Ionicons name="location-outline" size={20} color="#666" />
            <Text style={styles.detailText}>Address: {therapist.address}</Text>
          </View>
          
          <View style={styles.detailItem}>
            <Ionicons name="navigate-outline" size={20} color="#666" />
            <Text style={styles.detailText}>Distance: {therapist.distance.toFixed(1)} km</Text>
          </View>
        </View>
        
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Services</Text>
          
          {services.map((service, index) => (
            <View key={index} style={styles.serviceItem}>
              <Text style={styles.serviceText}>{service.name}</Text>
              <Text style={styles.servicePrice}>{service.currency} {service.price}</Text>
            </View>
          ))}
          
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>THB {totalAmount}</Text>
          </View>
        </View>
        
        <View style={styles.paymentContainer}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentMethod}>
            <Ionicons name="cash-outline" size={24} color="#333" />
            <Text style={styles.paymentText}>Cash on Delivery</Text>
          </View>
          <Text style={styles.paymentNote}>You will pay directly to the therapist after the service</Text>
        </View>
      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.confirmButton,
            isLoading && styles.disabledButton
          ]}
          onPress={handleConfirmBooking}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.confirmButtonText}>Confirm Booking</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 16,
    marginLeft: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 16,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  therapistCard: {
    flexDirection: 'row',
    backgroundColor: '#FCF4FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  therapistImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  therapistInfo: {
    marginLeft: 16,
    justifyContent: 'center',
  },
  therapistName: {
    fontSize: 18,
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
    marginLeft: 4,
    color: '#666',
  },
  sectionContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailText: {
    marginLeft: 12,
    color: '#333',
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  serviceText: {
    color: '#333',
  },
  servicePrice: {
    fontWeight: '500',
    color: '#333',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8D45FA',
  },
  paymentContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#8D45FA',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FCF4FF',
  },
  paymentText: {
    marginLeft: 12,
    color: '#333',
    fontWeight: '500',
  },
  paymentNote: {
    marginTop: 12,
    color: '#666',
    fontSize: 12,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  confirmButton: {
    backgroundColor: '#8D45FA',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#b98fd6',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default BookingConfirmationScreen;
