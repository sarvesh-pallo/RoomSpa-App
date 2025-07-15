import React from 'react';
import { Stack } from 'expo-router';
import { useAuth } from '../../context/authContext';

export default function HomeLayout() {
  const { userRole } = useAuth();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen 
        name="home" 
        options={{
          title: 'Home',
        }}
      />
      <Stack.Screen
        name="(therapist)"
        options={{
          title: 'Therapist Area',
        }}
      />
      <Stack.Screen
        name="finding_therapist"
        options={{
          title: 'Finding Therapist',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="available_therapist"
        options={{
          title: 'Available Therapists',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="therapist_tracking"
        options={{
          title: 'Track Therapist',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="waiting_therapist"
        options={{
          title: 'Waiting for Therapist',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="booking_confirmation"
        options={{
          title: 'Confirm Booking',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="booking_success"
        options={{
          title: 'Booking Success',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="cancel_therapist"
        options={{
          title: 'Cancel Booking',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="profile"
        options={{
          title: 'Profile',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="services"
        options={{
          title: 'Services',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="therapist_details"
        options={{
          title: 'Therapist Details',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="notification"
        options={{
          title: 'Notifications',
          animation: 'slide_from_right',
        }}
      />
    </Stack>
  );
}