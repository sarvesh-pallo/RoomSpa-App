import React from 'react';
import { Tabs } from 'expo-router';

export default function HomeLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' }
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          href: '/(home)/home',
        }}
      />      
      <Tabs.Screen
        name="(therapist)"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          href: '/(home)/profile',
        }}
      />
      <Tabs.Screen
        name="available_therapist"
        options={{
          href: '/(home)/available_therapist',
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          href: '/(home)/services',
        }}
      />
      <Tabs.Screen
        name="offer"
        options={{
          href: '/(home)/offer',
        }}
      />
      <Tabs.Screen
        name="notification"
        options={{
          href: '/(home)/notification',
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          href: '/(home)/wallet',
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          href: '/(home)/history',
        }}
      />
      <Tabs.Screen
        name="referral"
        options={{
          href: '/(home)/referral',
        }}
      />
      <Tabs.Screen
        name="about_us"
        options={{
          href: '/(home)/about_us',
        }}
      />
      <Tabs.Screen
        name="finding_therapist"
        options={{
          href: '/(home)/finding_therapist',
        }}
      />
      <Tabs.Screen
        name="book_appointment"
        options={{
          href: '/(home)/book_appointment',
        }}
      />
      <Tabs.Screen
        name="booking_success"
        options={{
          href: '/(home)/booking_success',
        }}
      />
      <Tabs.Screen
        name="cancel_therapist"
        options={{
          href: '/(home)/cancel_therapist',
        }}
      />
      <Tabs.Screen
        name="waiting_therapist"
        options={{
          href: '/(home)/waiting_therapist',
        }}
      />
      <Tabs.Screen
        name="therapist_details"
        options={{
          href: '/(home)/therapist_details',
        }}
      />      <Tabs.Screen
        name="therapist_tracking"
        options={{
          href: '/(home)/therapist_tracking',
        }}
      />      <Tabs.Screen
        name="complain"
        options={{
          href: '/(home)/complain',
        }}
      />
      <Tabs.Screen
        name="address"
        options={{
          href: '/(home)/address',
        }}
      />
    </Tabs>
  );
}