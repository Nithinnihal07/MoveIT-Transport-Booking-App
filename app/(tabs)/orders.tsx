import { useMemo } from "react";

import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";

import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { Check, MapPin } from "lucide-react-native";

import { COLORS } from "../../constants/colors";
import { useBookings } from "../../store/bookingStore";

const VEHICLE_IMAGES_BY_ID: Record<string, ImageSourcePropType> = {
  "2-wheeler": require("../../assets/images/two-wheeler.webp"),
  "3-wheeler": require("../../assets/images/three-weeler.webp"),
  "tata-ace": require("../../assets/images/tata-ace.webp"),
  "pickup-8ft": require("../../assets/images/truck.webp"),
  "tata-407": require("../../assets/images/tata-truck.webp"),
};

const VEHICLE_IMAGES_BY_NAME: Record<string, ImageSourcePropType> = {
  "2 Wheeler": require("../../assets/images/two-wheeler.webp"),
  "3 Wheeler": require("../../assets/images/three-weeler.webp"),
  "Tata Ace": require("../../assets/images/tata-ace.webp"),
  "Pickup 8ft": require("../../assets/images/truck.webp"),
  "Tata 407": require("../../assets/images/tata-truck.webp"),
};

const getVehicleImageSource = (
  vehicleId?: string,
  vehicleName?: string,
): ImageSourcePropType | null => {
  if (vehicleId && VEHICLE_IMAGES_BY_ID[vehicleId]) {
    return VEHICLE_IMAGES_BY_ID[vehicleId];
  }
  if (vehicleName && VEHICLE_IMAGES_BY_NAME[vehicleName]) {
    return VEHICLE_IMAGES_BY_NAME[vehicleName];
  }
  return null;
};

export default function OrdersScreen() {
  const bookings = useBookings();

  const params = useLocalSearchParams<{
    newBookingId?: string;
  }>();

  const newBookingId = Array.isArray(params.newBookingId)
    ? params.newBookingId[0]
    : params.newBookingId;

  const latestBooking = useMemo(
    () => bookings.find((booking) => booking.id === newBookingId),
    [bookings, newBookingId],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>

        <Text style={styles.headerSubtitle}>
          Track and manage your bookings
        </Text>
      </View>

      <View style={styles.content}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* BOOKING SUCCESS CONFIRMATION */}
          {latestBooking && (
            <View style={styles.successCard}>
              <View style={styles.successIconOuter}>
                <View style={styles.successIconInner}>
                  <Check size={35} color="#FFFFFF" strokeWidth={3} />
                </View>
              </View>

              <Text style={styles.successTitle}>Booking Successful!</Text>

              <Text style={styles.successSubtitle}>
                Your booking has been confirmed.
              </Text>

              <View style={styles.bookingIdCard}>
                <Text style={styles.bookingIdLabel}>Booking ID</Text>

                <Text style={styles.bookingId}>{latestBooking.id}</Text>
              </View>
            </View>
          )}

          {/* MY ORDERS */}
          <View style={styles.ordersHeader}>
            <Text style={styles.sectionTitle}>My Orders</Text>

            <View style={styles.orderCount}>
              <Text style={styles.orderCountText}>
                {bookings.length} bookings
              </Text>
            </View>
          </View>

          {bookings.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <MapPin size={30} color={COLORS.primary} />
              </View>

              <Text style={styles.emptyTitle}>No Orders Yet</Text>

              <Text style={styles.emptySubtitle}>
                Your transport bookings will appear here.
              </Text>
            </View>
          ) : (
            bookings.map((booking) => {
              const imageSource = getVehicleImageSource(
                (booking as { vehicleId?: string }).vehicleId,
                booking.vehicleName,
              );

              return (
                <View
                  key={booking.id}
                  style={[
                    styles.orderCard,
                    booking.id === newBookingId && styles.newOrderCard,
                  ]}
                >
                  <View style={styles.orderTop}>
                    <View style={styles.vehicleImage}>
                      {imageSource ? (
                        <Image
                          source={imageSource}
                          style={styles.vehiclePhoto}
                          resizeMode="contain"
                        />
                      ) : (
                        <Text style={styles.vehicleEmoji}>
                          {booking.vehicleIcon}
                        </Text>
                      )}
                    </View>

                    <View style={styles.orderDetails}>
                      <Text style={styles.vehicleName}>
                        {booking.vehicleName}
                      </Text>

                      <Text style={styles.bookingNumber}>{booking.id}</Text>

                      <Text style={styles.orderCapacity}>
                        {booking.capacity}
                      </Text>
                    </View>

                    <View style={styles.orderRight}>
                      <View
                        style={[
                          styles.statusBadge,
                          booking.status === "Confirmed"
                            ? styles.confirmedBadge
                            : booking.status === "Completed"
                              ? styles.completedBadge
                              : styles.transitBadge,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            booking.status === "Confirmed"
                              ? styles.confirmedText
                              : booking.status === "Completed"
                                ? styles.completedText
                                : styles.transitText,
                          ]}
                        >
                          {booking.status}
                        </Text>
                      </View>

                      <Text style={styles.orderFare}>
                        ₹{booking.fare.toLocaleString("en-IN")}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.orderRoute}>
                    <View style={styles.routeLineRow}>
                      <MapPin size={15} color="#F59E0B" />

                      <Text style={styles.routeText} numberOfLines={1}>
                        {booking.pickupName}
                      </Text>
                    </View>

                    <View style={styles.routeLineRow}>
                      <MapPin size={15} color="#3478D4" />

                      <Text style={styles.routeText} numberOfLines={1}>
                        {booking.dropName}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.orderFooter}>
                    <Text style={styles.paymentText}>
                      Paid by{" "}
                      {booking.paymentMethod === "wallet"
                        ? "Company Wallet"
                        : "Cash"}
                    </Text>

                    <Text style={styles.distanceText}>
                      {booking.distanceKm} km · {booking.durationMinutes} min
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },

  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 22,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  headerSubtitle: {
    fontSize: 12,
    color: "#D6E1F0",
    marginTop: 5,
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 17,
    paddingBottom: 110,
  },

  // SUCCESS CARD
  successCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    alignItems: "center",
    paddingHorizontal: 17,
    paddingTop: 22,
    paddingBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 22,
  },

  successIconOuter: {
    width: 91,
    height: 91,
    borderRadius: 46,
    backgroundColor: "#DDF3E5",
    alignItems: "center",
    justifyContent: "center",
  },

  successIconInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#35B86B",
    alignItems: "center",
    justifyContent: "center",
  },

  successTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginTop: 15,
  },

  successSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 7,
  },

  bookingIdCard: {
    width: "100%",
    backgroundColor: COLORS.background,
    borderRadius: 14,
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 19,
  },

  bookingIdLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  bookingId: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginTop: 5,
    letterSpacing: 0.5,
  },

  // ORDERS LIST
  ordersHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  orderCount: {
    backgroundColor: "#E8EDF5",
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  orderCountText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  newOrderCard: {
    borderColor: COLORS.accent,
    borderWidth: 1.4,
  },

  orderTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  vehicleImage: {
    width: 69,
    height: 60,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  vehiclePhoto: {
    width: 60,
    height: 50,
  },

  vehicleEmoji: {
    fontSize: 36,
  },

  orderDetails: {
    flex: 1,
  },

  vehicleName: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  bookingNumber: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  orderCapacity: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  orderRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 8,
  },

  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  confirmedBadge: {
    backgroundColor: "#DDF3E5",
  },

  transitBadge: {
    backgroundColor: "#E1EDFF",
  },

  completedBadge: {
    backgroundColor: "#E5E7EB",
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },

  confirmedText: {
    color: "#178343",
  },

  transitText: {
    color: "#2764C5",
  },

  completedText: {
    color: "#4B5563",
  },

  orderFare: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  orderRoute: {
    marginTop: 13,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    gap: 8,
  },

  routeLineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  routeText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  orderFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },

  paymentText: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },

  distanceText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  // EMPTY STATE
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    alignItems: "center",
    padding: 30,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 14,
  },

  emptySubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 7,
    lineHeight: 18,
  },
});
