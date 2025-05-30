import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Image, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { searchTherapists, Therapist } from '../../services/therapistSearchService';
import { combineDateTimeToISO } from '../../services/dateUtils';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  duration: string;
}

const FindingTherapistScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [searchComplete, setSearchComplete] = useState(false);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const fetchTherapists = async () => {
      try {
        setLoading(true);
        
        const latitude = parseFloat(params.latitude as string);
        const longitude = parseFloat(params.longitude as string);
        const radius = parseFloat(params.radius as string);
        const selectedDate = params.selectedDate as string;
        const fromTime = params.fromTime as string;
        const toTime = params.toTime as string;
        
        let services: Service[] = [];
        try {
          services = JSON.parse(params.services as string);
        } catch (e) {
          console.error('Error parsing services:', e);
          setError('Invalid service information');
          setLoading(false);
          return;
        }
        
        const serviceNames = services.map(service => service.name);
        
        const timeSlotFrom = combineDateTimeToISO(selectedDate, fromTime);
        const timeSlotTo = combineDateTimeToISO(selectedDate, toTime);
          console.log('Searching for therapists with params:', {
          latitude,
          longitude,
          services: serviceNames,
          radius,
          timeSlotFrom,
          timeSlotTo
        });
        
        const results = await searchTherapists(
          latitude,
          longitude,
          serviceNames,
          radius,
          timeSlotFrom,
          timeSlotTo
        );
          console.log('Found therapists:', results.length);
        setTherapists(results);
        setSearchComplete(true);
        
        if (results.length > 0) {
          setTimeout(() => {
            router.push({
              pathname: '/(home)/available_therapist',
              params: {
                therapists: JSON.stringify(results),
                services: params.services as string,
                total: params.total as string,
                selectedDate: selectedDate,
                fromTime: fromTime,
                toTime: toTime
              }
            });
          }, 1000);
        }
      } catch (error) {
        console.error('Error searching for therapists:', error);
        setError('Failed to search for therapists. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchTherapists();
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />
      
      <View style={styles.content}>
        <Image
          source={require('../../assets/images/auth/therapist.png')}
          style={styles.image}
          resizeMode="contain"
        />
        
        {loading ? (
          <>
            <Text style={styles.title}>Finding Therapists...</Text>
            <Text style={styles.subtitle}>Please wait while we search for available therapists</Text>
            <ActivityIndicator size="large" color="#8D45FA" style={styles.loader} />
          </>
        ) : searchComplete && therapists.length === 0 ? (
          <>
            <Text style={styles.title}>No Therapists Found</Text>
            <Text style={styles.subtitle}>
              We couldn't find any therapists available for your selected services and time.
              Please try different services or time slots.
            </Text>
            <View style={styles.buttonContainer}>
              <Text 
                style={styles.button}
                onPress={() => router.back()}
              >
                Go Back
              </Text>
            </View>
          </>
        ) : error ? (
          <>
            <Text style={styles.title}>Oops!</Text>
            <Text style={styles.subtitle}>{error}</Text>
            <View style={styles.buttonContainer}>
              <Text 
                style={styles.button}
                onPress={() => router.back()}
              >
                Go Back
              </Text>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.title}>Found {therapists.length} Therapists!</Text>
            <Text style={styles.subtitle}>Redirecting you to available therapists...</Text>
            <ActivityIndicator size="small" color="#8D45FA" style={styles.loader} />
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCF4FF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  image: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  loader: {
    marginTop: 20,
  },
  buttonContainer: {
    marginTop: 20,
  },
  button: {
    backgroundColor: '#8D45FA',
    padding: 15,
    borderRadius: 10,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    minWidth: 150,
  }
});

export default FindingTherapistScreen;