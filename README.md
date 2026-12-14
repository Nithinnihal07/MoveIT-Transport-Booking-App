# MoveIT – Transport Booking App

MoveIT is a mobile transport booking application built using React Native and Expo. Users can select pickup and drop locations, view available vehicles, check estimated distance and travel time, calculate fares, and place bookings.

## Features

- Home screen with available transport services.
- Pickup and drop location search.
- Location suggestions using OpenStreetMap Nominatim.
- Road distance and estimated travel time using OSRM.
- Multiple vehicle options with fare calculation.
- Fare breakdown and payment method selection.
- Booking confirmation with a unique booking ID.
- Orders screen to view saved bookings.
- Zustand state management.
- Booking data persistence using AsyncStorage.

## Tech Stack

- React Native
- Expo
- TypeScript
- Expo Router
- Zustand
- AsyncStorage
- Axios
- React Native Safe Area Context
- Lucide React Native icons

## APIs Used

- **OpenStreetMap Nominatim:** Location search and address suggestions.
- **OSRM:** Road distance and estimated travel time.

These services require an internet connection.

## Getting Started

### Prerequisites

- Node.js and npm
- Expo Go on your mobile device
- VS Code (recommended)

### Installation

1. Clone this repository:

   ```bash
   git clone YOUR_GITHUB_REPOSITORY_URL
   ```

2. Open the project folder:

   ```bash
   cd MoveIT-Transport-Booking-App
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the Expo development server:

   ```bash
   npx expo start
   ```

5. Scan the QR code using Expo Go to run the application on your phone.

## Project Structure

```text
MoveIT-Transport-Booking-App/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── orders.tsx
│   │   └── account.tsx
│   ├── _layout.tsx
│   ├── location.tsx
│   ├── vehicle.tsx
│   └── review.tsx
├── assets/
│   ├── images/
│   └── svg/
├── components/
│   └── home/
├── constants/
├── services/
├── store/
├── types/
├── utils/
├── package.json
└── README.md
```

## Packages Used

Main packages used in the project include:

- `expo` – React Native development environment.
- `expo-router` – File-based navigation.
- `zustand` – State management.
- `@react-native-async-storage/async-storage` – Local data persistence.
- `axios` – API requests.
- `react-native-safe-area-context` – Safe area handling.
- `lucide-react-native` – Icons.

## Fare Calculation

The fare is calculated using the selected vehicle's base fare, road distance, and estimated travel time.

**Fare = Base Fare + (Distance × Per KM Charge) + (Duration × Per Minute Charge)**

The final amount is rounded to the nearest rupee.

## Current Limitations / Future Improvements

- Booking and order data are stored locally on the device using AsyncStorage. A backend server and database are not integrated.
- Wallet and cash payment selection is for demonstration purposes. No real payment gateway is connected.
- Location search and route information depend on the availability of the public APIs and an internet connection.
- User authentication and live booking tracking can be added in future versions.

## Author

Developed as a transport booking application project.
