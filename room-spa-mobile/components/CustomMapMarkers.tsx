import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MarkerProps {
  isOnline?: boolean;
}

export const TherapistMarker: React.FC<MarkerProps> = ({ isOnline = false }) => {
  return (
    <View style={styles.markerContainer}>
      <View style={[styles.therapistMarker, isOnline ? styles.onlineBorder : styles.offlineBorder]}>
        <Ionicons name="medical" size={18} color="white" />
        <View 
          style={[
            styles.statusDot, 
            { backgroundColor: isOnline ? '#4CAF50' : '#F44336' }
          ]} 
        />
      </View>
      <View style={styles.markerShadow} />
      <View style={styles.markerPin} />
    </View>
  );
};

export const CustomerMarker: React.FC<MarkerProps> = ({ isOnline = false }) => {
  return (
    <View style={styles.markerContainer}>
      <View style={[styles.customerMarker, isOnline ? styles.onlineBorder : styles.offlineBorder]}>
        <Ionicons name="person" size={18} color="white" />
        <View 
          style={[
            styles.statusDot, 
            { backgroundColor: isOnline ? '#4CAF50' : '#F44336' }
          ]} 
        />
      </View>
      <View style={styles.markerShadow} />
      <View style={styles.markerPin} />
    </View>
  );
};

export const DestinationMarker: React.FC = () => {
  return (
    <View style={styles.markerContainer}>
      <View style={styles.destinationMarker}>
        <Ionicons name="location" size={18} color="white" />
      </View>
      <View style={styles.markerShadow} />
      <View style={styles.markerPin} />
    </View>
  );
};

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 60,
  },
  therapistMarker: {
    backgroundColor: '#9E39BF',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  customerMarker: {
    backgroundColor: '#4285F4',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  destinationMarker: {
    backgroundColor: '#EA4335',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  onlineBorder: {
    borderColor: '#4CAF50',
  },
  offlineBorder: {
    borderColor: '#F44336',
  },
  statusDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'white',
  },
  markerShadow: {
    width: 20,
    height: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 10,
    marginTop: 3,
  },
  markerPin: {
    width: 3,
    height: 10,
    backgroundColor: '#555',
    marginTop: -5,
  },
});
