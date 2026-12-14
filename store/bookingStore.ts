
import AsyncStorage from '@react-native-async-storage/async-storage';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Booking = {
  id: string;

  pickupName: string;
  pickupAddress: string;

  dropName: string;
  dropAddress: string;

  vehicleName: string;
  vehicleIcon: string;
  capacity: string;

  distanceKm: number;
  durationMinutes: number;

  fare: number;

  paymentMethod: 'wallet' | 'cash';

  status: 'Confirmed' | 'In Transit' | 'Completed';

  createdAt: string;
};

type BookingState = {
  bookings: Booking[];

  addBooking: (booking: Booking) => void;
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      bookings: [],

      addBooking: (booking) =>
        set((state) => ({
          bookings: [
            booking,
            ...state.bookings.filter(
              (item) => item.id !== booking.id
            ),
          ],
        })),
    }),
    {
      name: 'moveit-bookings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Hook used by the Orders screen
export const useBookings = () =>
  useBookingStore((state) => state.bookings);

// Function used by the Review Booking screen
export const addBooking = (booking: Booking) =>
  useBookingStore.getState().addBooking(booking);
