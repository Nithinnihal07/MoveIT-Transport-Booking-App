import { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";
import { addBooking } from "../store/bookingStore";

import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Clock3,
  MapPin,
  Route,
  Wallet,
} from "lucide-react-native";

import { COLORS } from "../constants/colors";

import type { SelectedLocation } from "../types/location";
import type { VehicleFare } from "../utils/fareCalculator";

type PaymentMethod = "wallet" | "cash";

const WALLET_BALANCE = 500;

const VEHICLE_IMAGES: Record<string, ImageSourcePropType> = {
  "2-wheeler": require("../assets/images/two-wheeler.webp"),
  "3-wheeler": require("../assets/images/three-weeler.webp"),
  "tata-ace": require("../assets/images/tata-ace.webp"),
  "pickup-8ft": require("../assets/images/truck.webp"),
  "tata-407": require("../assets/images/tata-truck.webp"),
};

const parseJson = <T,>(value?: string | string[]): T | null => {
  try {
    const rawValue = Array.isArray(value) ? value[0] : value;

    if (!rawValue) return null;

    return JSON.parse(rawValue) as T;
  } catch {
    return null;
  }
};

export default function ReviewScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    pickup?: string;
    drop?: string;
    distanceKm?: string;
    durationMinutes?: string;
    selectedVehicle?: string;
  }>();

  // RECEIVE DATA FROM SCREEN 3
  const pickup = useMemo(
    () => parseJson<SelectedLocation>(params.pickup),
    [params.pickup],
  );

  const drop = useMemo(
    () => parseJson<SelectedLocation>(params.drop),
    [params.drop],
  );

  const selectedVehicle = useMemo(
    () => parseJson<VehicleFare>(params.selectedVehicle),
    [params.selectedVehicle],
  );

  const distanceKm = Number(params.distanceKm);
  const durationMinutes = Number(params.durationMinutes);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("wallet");

  const fare = selectedVehicle?.totalFare ?? 0;

  const formatDuration = (totalMinutes: number) => {
    const minutes = Math.round(totalMinutes);

    const days = Math.floor(minutes / 1440);
    const remainingAfterDays = minutes % 1440;

    const hours = Math.floor(remainingAfterDays / 60);
    const remainingMinutes = remainingAfterDays % 60;

    const parts: string[] = [];

    if (days > 0) {
      parts.push(`${days} day${days > 1 ? "s" : ""}`);
    }

    if (hours > 0) {
      parts.push(`${hours} hr${hours > 1 ? "s" : ""}`);
    }

    if (remainingMinutes > 0) {
      parts.push(`${remainingMinutes} min`);
    }

    return parts.length > 0 ? parts.join(" ") : "0 min";
  };

  const hasValidData =
    !!pickup &&
    !!drop &&
    !!selectedVehicle &&
    Number.isFinite(distanceKm) &&
    Number.isFinite(durationMinutes) &&
    distanceKm > 0 &&
    durationMinutes > 0;

  const walletHasBalance = fare <= WALLET_BALANCE;

  const handleBookNow = () => {
    if (!hasValidData || !pickup || !drop || !selectedVehicle) {
      return;
    }

    if (paymentMethod === "wallet" && !walletHasBalance) {
      return;
    }

    const bookingId = `MVT${Date.now().toString().slice(-6)}`;

    // CREATE AND SAVE BOOKING
    addBooking({
      id: bookingId,

      pickupName: pickup.name,
      pickupAddress: pickup.displayName,

      dropName: drop.name,
      dropAddress: drop.displayName,

      vehicleName: selectedVehicle.name,
      vehicleIcon: selectedVehicle.icon,
      capacity: selectedVehicle.capacity,

      distanceKm,
      durationMinutes,

      fare,

      paymentMethod,

      status: "Confirmed",

      createdAt: new Date().toISOString(),
    });

    // OPEN ORDERS TAB WITH SUCCESS CONFIRMATION
    router.replace({
      pathname: "/(tabs)/orders",
      params: {
        newBookingId: bookingId,
      },
    });
  };

  if (!hasValidData) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={23} color="#FFFFFF" />
          </Pressable>

          <Text style={styles.headerTitle}>Review Booking</Text>

          <View style={styles.headerRight} />
        </View>

        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Booking details unavailable</Text>

          <Text style={styles.errorText}>
            Please return to vehicle selection and try again.
          </Text>

          <Pressable
            style={styles.backToVehicleButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backToVehicleText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const vehicleImageSource = VEHICLE_IMAGES[selectedVehicle.id];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={23} color="#FFFFFF" />
          </Pressable>

          <Text style={styles.headerTitle}>Review Booking</Text>

          <View style={styles.headerRight} />
        </View>

        {/* CONTENT */}
        <View style={styles.content}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* SELECTED VEHICLE */}
            <View style={styles.vehicleCard}>
              <View style={styles.vehicleImage}>
                {vehicleImageSource ? (
                  <Image
                    source={vehicleImageSource}
                    style={styles.vehiclePhoto}
                    resizeMode="contain"
                  />
                ) : (
                  <Text style={styles.vehicleEmoji}>
                    {selectedVehicle.icon}
                  </Text>
                )}
              </View>

              <View style={styles.vehicleDetails}>
                <Text style={styles.vehicleName}>{selectedVehicle.name}</Text>

                <Text style={styles.vehicleCapacity}>
                  {selectedVehicle.capacity}
                </Text>
              </View>
            </View>

            {/* PICKUP AND DROP */}
            <View style={styles.locationSection}>
              <View style={styles.locationRow}>
                <View style={styles.locationIcon}>
                  <MapPin size={23} color="#F59E0B" fill="#F59E0B" />
                </View>

                <View style={styles.locationDetails}>
                  <Text style={styles.locationLabel}>Pickup</Text>

                  <Text style={styles.locationName}>{pickup.name}</Text>

                  <Text style={styles.locationAddress}>
                    {pickup.displayName}
                  </Text>
                </View>
              </View>

              <View style={styles.locationConnector}>
                <View style={styles.connectorLine} />
              </View>

              <View style={styles.locationRow}>
                <View style={styles.locationIcon}>
                  <MapPin size={23} color="#3478D4" fill="#3478D4" />
                </View>

                <View style={styles.locationDetails}>
                  <Text style={styles.locationLabel}>Drop</Text>

                  <Text style={styles.locationName}>{drop.name}</Text>

                  <Text style={styles.locationAddress}>{drop.displayName}</Text>
                </View>
              </View>

              {/* DISTANCE AND TIME */}
              <View style={styles.routeStats}>
                <View style={styles.statItem}>
                  <Route size={20} color={COLORS.primary} />

                  <Text style={styles.statText}>{distanceKm} km</Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <Clock3 size={20} color={COLORS.primary} />
                  <Text style={styles.statText}>
                    {formatDuration(durationMinutes)}
                  </Text>
                </View>
              </View>
            </View>

            {/* FARE SUMMARY */}
            <View style={styles.fareSection}>
              <Text style={styles.sectionTitle}>Fare Summary</Text>

              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Base Fare</Text>

                <Text style={styles.fareValue}>
                  ₹{selectedVehicle.baseFare}
                </Text>
              </View>

              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Distance Charge</Text>

                <Text style={styles.fareValue}>
                  ₹{Math.round(selectedVehicle.distanceCharge)}
                </Text>
              </View>

              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Time Charge</Text>

                <Text style={styles.fareValue}>
                  ₹{Math.round(selectedVehicle.timeCharge)}
                </Text>
              </View>

              <View style={styles.fareDivider} />

              <View style={styles.totalFareRow}>
                <Text style={styles.totalFareLabel}>Estimated Fare</Text>

                <Text style={styles.totalFare}>
                  ₹{fare.toLocaleString("en-IN")}
                </Text>
              </View>
            </View>

            {/* PAYMENT METHOD */}
            <View style={styles.paymentSection}>
              <Text style={styles.sectionTitle}>Payment Method</Text>

              {/* COMPANY WALLET */}
              <Pressable
                style={[
                  styles.paymentOption,
                  paymentMethod === "wallet" && styles.selectedPaymentOption,
                  !walletHasBalance && styles.unavailablePaymentOption,
                ]}
                onPress={() => setPaymentMethod("wallet")}
              >
                <View
                  style={[
                    styles.radioOuter,
                    paymentMethod === "wallet" && styles.radioSelected,
                  ]}
                >
                  {paymentMethod === "wallet" && (
                    <View style={styles.radioInner} />
                  )}
                </View>

                <Wallet size={27} color={COLORS.primary} />

                <View style={styles.paymentDetails}>
                  <Text style={styles.paymentName}>Company Wallet</Text>

                  <Text style={styles.paymentDescription}>
                    Balance: ₹{WALLET_BALANCE}
                  </Text>

                  {!walletHasBalance && (
                    <Text style={styles.insufficientText}>
                      Insufficient balance
                    </Text>
                  )}
                </View>
              </Pressable>

              {/* CASH */}
              <Pressable
                style={[
                  styles.paymentOption,
                  paymentMethod === "cash" && styles.selectedPaymentOption,
                ]}
                onPress={() => setPaymentMethod("cash")}
              >
                <View
                  style={[
                    styles.radioOuter,
                    paymentMethod === "cash" && styles.radioSelected,
                  ]}
                >
                  {paymentMethod === "cash" && (
                    <View style={styles.radioInner} />
                  )}
                </View>

                <Banknote size={27} color={COLORS.primary} />

                <View style={styles.paymentDetails}>
                  <Text style={styles.paymentName}>Cash</Text>

                  <Text style={styles.paymentDescription}>Pay the driver</Text>
                </View>
              </Pressable>
            </View>
          </ScrollView>

          {/* BOOK NOW */}
          <View style={styles.bottomContainer}>
            <Pressable style={styles.bookButton} onPress={handleBookNow}>
              <Text style={styles.bookButtonText}>Book Now</Text>

              <ArrowRight size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // HEADER
  header: {
    height: 58,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 17,
  },

  backButton: {
    width: 38,
    height: 38,
    justifyContent: "center",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  headerRight: {
    width: 38,
  },

  // CONTENT
  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 27,
    borderTopRightRadius: 27,
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 16,
    paddingBottom: 20,
  },

  // VEHICLE
  vehicleCard: {
    minHeight: 85,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 13,
  },

  vehicleImage: {
    width: 100,
    height: 62,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  vehiclePhoto: {
    width: 88,
    height: 54,
  },

  vehicleEmoji: {
    fontSize: 42,
  },

  vehicleDetails: {
    flex: 1,
  },

  vehicleName: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  vehicleCapacity: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 5,
  },

  // LOCATIONS
  locationSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    marginTop: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
  },

  locationIcon: {
    width: 28,
    alignItems: "center",
    paddingTop: 2,
  },

  locationDetails: {
    flex: 1,
  },

  locationLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 3,
  },

  locationName: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  locationAddress: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
    marginTop: 3,
  },

  locationConnector: {
    height: 19,
    paddingLeft: 13,
    justifyContent: "center",
  },

  connectorLine: {
    width: 1,
    height: 18,
    backgroundColor: COLORS.border,
  },

  // ROUTE STATS
  routeStats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 12,
    marginTop: 17,
    gap: 20,
  },

  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  statText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  statDivider: {
    height: 22,
    width: 1,
    backgroundColor: COLORS.border,
  },

  // FARE SUMMARY
  fareSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    marginTop: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginBottom: 14,
  },

  fareRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  fareLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  fareValue: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },

  fareDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 5,
  },

  totalFareRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },

  totalFareLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  totalFare: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  // PAYMENT
  paymentSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    marginTop: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  paymentOption: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 9,
    gap: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },

  selectedPaymentOption: {
    borderColor: COLORS.accent,
    backgroundColor: "#FFF9F1",
  },

  unavailablePaymentOption: {
    opacity: 0.6,
  },

  radioOuter: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.textSecondary,
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    borderColor: COLORS.accent,
  },

  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.accent,
  },

  paymentDetails: {
    flex: 1,
  },

  paymentName: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  paymentDescription: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  insufficientText: {
    fontSize: 10,
    color: COLORS.error,
    marginTop: 3,
  },

  // BOTTOM BUTTON
  bottomContainer: {
    paddingHorizontal: 15,
    paddingTop: 11,
    paddingBottom: 12,
    backgroundColor: COLORS.background,
  },

  bookButton: {
    height: 49,
    borderRadius: 25,
    backgroundColor: COLORS.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  bookButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  // INVALID DATA
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    backgroundColor: COLORS.background,
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginBottom: 9,
  },

  errorText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },

  backToVehicleButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 25,
    marginTop: 20,
  },

  backToVehicleText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
