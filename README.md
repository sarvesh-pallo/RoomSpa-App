# RoomSpa

A two-sided on-demand spa and wellness booking platform. Customers can discover therapists, book appointments, track therapists in real-time, and chat — while therapists manage their bookings, earnings, and availability from a dedicated portal.

## Features

### Customer Side
- **Service browsing** — Browse spa & wellness services with detailed descriptions
- **Therapist discovery** — View available therapists, profiles, ratings, and specializations
- **Appointment booking** — Select services, pick date/time, choose address, and confirm bookings
- **Live therapist tracking** — Real-time WebSocket-based location tracking on Google Maps
- **In-app chat** — Direct messaging with assigned therapists
- **Wallet system** — In-app wallet for payments and transaction history
- **Referral program** — Invite friends and earn rewards
- **Booking history** — View past and upcoming appointments
- **Notifications** — Push notifications for booking updates and offers
- **Complaint system** — Report issues directly from the app

### Therapist Side
- **Dedicated dashboard** — Separate home screen with booking requests and schedule
- **Earnings tracker** — View earnings breakdown and payment history
- **Inbox & chat** — Manage customer conversations
- **Live tracking** — Share real-time location with customers en route
- **Profile management** — Update services, profile pictures, and bank details
- **Booking management** — Accept/decline bookings with status updates

### Authentication
- Email/password and phone number signup
- OTP verification (email & phone)
- Role selection — Customer or Therapist onboarding flows
- Forgot password with reset code verification

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native, Expo (SDK 53), Expo Router, NativeWind |
| Real-time | WebSockets (live location tracking & chat) |
| Maps | React Native Maps, Google Maps API, Expo Location |
| Notifications | Expo Notifications |
| State & Storage | AsyncStorage, React Context |
| UI | NativeWind (Tailwind CSS), React Native Paper |
| Navigation | Expo Router with nested tab/stack layouts |
| Code Quality | TypeScript, ESLint, Jest |

## Project Structure

```
RoomSpa-App/
└── room-spa-mobile/
    ├── app/
    │   ├── (auth)/              # Auth flows (login, signup, OTP, onboarding)
    │   └── (home)/
    │       ├── (therapist)/     # Therapist portal (dashboard, earnings, chat)
    │       ├── home.tsx         # Customer home screen
    │       ├── services.tsx     # Service listing
    │       ├── book_appointment.tsx
    │       ├── therapist_tracking.tsx  # Live GPS tracking
    │       ├── chat.tsx         # In-app messaging
    │       ├── wallet.tsx       # Wallet & transactions
    │       └── ...              # 20+ more screens
    └── components/
        ├── CustomMapMarkers.tsx
        ├── BottomTabBar.tsx
        ├── TherapistBottomTabBar.tsx
        ├── BankDetailsForm.tsx
        ├── SidebarMenu.tsx
        └── ...
```

## App Screens

| Auth | Customer | Therapist |
|------|----------|-----------|
| Welcome & Onboarding | Home & Services | Dashboard |
| Customer / Therapist Signup | Browse Therapists | Earnings & Payments |
| OTP & Phone Verification | Book Appointment | Inbox & Chat |
| Forgot Password Flow | Live Tracking | Live Location Sharing |
| | Chat with Therapist | Profile & Bank Details |
| | Wallet & Referrals | Booking Management |
| | Booking History | |
| | Offers & Notifications | |

## Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Android Studio / Xcode (for device emulation)

### Run the App

```bash
cd room-spa-mobile
npm install
npx expo start
```

## Key Highlights

- **Real-time tracking** — WebSocket-powered live GPS tracking between customer and therapist
- **Two-sided marketplace** — Completely separate UX flows for customers and therapists
- **50+ screens** — Full production app with auth, booking, payments, chat, and more
- **Role-based navigation** — Dynamic tab bars and sidebars based on user role
