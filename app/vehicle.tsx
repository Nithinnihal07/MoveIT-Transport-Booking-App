import { useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Info,
  MapPin,
  Route,
} from "lucide-react-native";

import { COLORS } from "../constants/colors";

import type { SelectedLocation } from "../types/location";

import {
  calculateVehicleFare,
  VEHICLES,
  type VehicleFare,
} from "../utils/fareCalculator";

import { getRoadRoute, type RouteDetails } from "../services/routeServices";

const VEHICLE_IMAGES: Record<string, ImageSourcePropType> = {
  "2-wheeler": require("../assets/images/two-wheeler.webp"),
  "3-wheeler": require("../assets/images/three-weeler.webp"),
  "tata-ace": require("../assets/images/tata-ace.webp"),
  "pickup-8ft": require("../assets/images/truck.webp"),
  "tata-407": require("../assets/images/tata-truck.webp"),
};

const parseLocation = (value?: string | string[]): SelectedLocation | null => {
  try {
    const rawValue = Array.isArray(value) ? value[0] : value;

    if (!rawValue) return null;

    return JSON.parse(rawValue) as SelectedLocation;
  } catch {
    return null;
  }
};

export default function VehicleScreen() {
  const router = useRouter();

  // RECEIVE DATA FROM SCREEN 2
  const params = useLocalSearchParams<{
    pickup?: string;
    drop?: string;
  }>();

  const pickup = useMemo(() => parseLocation(params.pickup), [params.pickup]);

  const drop = useMemo(() => parseLocation(params.drop), [params.drop]);

  const [routeDetails, setRouteDetails] = useState<RouteDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedVehicleId, setSelectedVehicleId] = useState("2-wheeler");

  const [retryCount, setRetryCount] = useState(0);

  // FETCH ROAD DISTANCE AND TRAVEL TIME
  useEffect(() => {
    let isActive = true;

    const fetchRoute = async () => {
      if (!pickup || !drop) {
        setError("Pickup or drop location is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setRouteDetails(null);

        const result = await getRoadRoute(pickup, drop);

        if (isActive) {
          setRouteDetails(result);
        }
      } catch (err) {
        if (isActive) {
          setError(
            "Unable to calculate route. Please check your internet connection and try again.",
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchRoute();

    return () => {
      isActive = false;
    };
  }, [pickup, drop, retryCount]);

  // CALCULATE VEHICLE FARES
  const vehicleFares: VehicleFare[] = useMemo(() => {
    if (!routeDetails) return [];

    return VEHICLES.map((vehicle) =>
      calculateVehicleFare(
        vehicle,
        routeDetails.distanceKm,
        routeDetails.durationMinutes,
      ),
    );
  }, [routeDetails]);

  const selectedVehicle = vehicleFares.find(
    (vehicle) => vehicle.id === selectedVehicleId,
  );

  const formatDistance = (distance: number) => {
    return Number.isInteger(distance)
      ? `${distance} km`
      : `${distance.toFixed(1)} km`;
  };

  // Format Time
  const formatDuration = (totalMinutes: number) => {
    const minutes = Math.round(totalMinutes);

    const days = Math.floor(minutes / 1440);
    const remainingAfterDays = minutes % 1440;

    const hours = Math.floor(remainingAfterDays / 60);
    const remainingMinutes = remainingAfterDays % 60;

    const parts: string[] = [];

    if (days > 0) parts.push(`${days} day${days > 1 ? "s" : ""}`);
    if (hours > 0) parts.push(`${hours} hr${hours > 1 ? "s" : ""}`);
    if (remainingMinutes > 0) {
      parts.push(`${remainingMinutes} min`);
    }

    return parts.length > 0 ? parts.join(" ") : "0 min";
  };

  // CONTINUE TO REVIEW SCREEN
  const handleContinue = () => {
    if (!pickup || !drop || !routeDetails || !selectedVehicle) {
      return;
    }

    router.push({
      pathname: "/review",
      params: {
        pickup: JSON.stringify(pickup),
        drop: JSON.stringify(drop),
        distanceKm: String(routeDetails.distanceKm),
        durationMinutes: String(routeDetails.durationMinutes),
        selectedVehicle: JSON.stringify(selectedVehicle),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={23} color="#FFFFFF" />
          </Pressable>

          <Text style={styles.headerTitle}>Choose Vehicle</Text>

          <View style={styles.headerRight} />
        </View>

        {/* CONTENT */}
        <View style={styles.content}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* ROUTE SUMMARY */}
            <View style={styles.routeCard}>
              <View style={styles.routeLocations}>
                <View style={styles.routeLocation}>
                  <MapPin size={19} color="#F59E0B" />

                  <Text style={styles.locationName} numberOfLines={1}>
                    {pickup?.name || "Pickup"}
                  </Text>
                </View>

                <ArrowRight size={19} color={COLORS.textSecondary} />

                <View style={styles.routeLocation}>
                  <MapPin size={19} color="#3478D4" />

                  <Text style={styles.locationName} numberOfLines={1}>
                    {drop?.name || "Drop"}
                  </Text>
                </View>
              </View>

              {loading ? (
                <View style={styles.routeLoading}>
                  <ActivityIndicator size="small" color={COLORS.accent} />

                  <Text style={styles.routeLoadingText}>
                    Calculating route...
                  </Text>
                </View>
              ) : error ? (
                <View style={styles.routeError}>
                  <Text style={styles.errorText}>{error}</Text>

                  <Pressable
                    onPress={() => setRetryCount((count) => count + 1)}
                  >
                    <Text style={styles.retryText}>Try Again</Text>
                  </Pressable>
                </View>
              ) : routeDetails ? (
                <View style={styles.routeStats}>
                  <View style={styles.statItem}>
                    <Route size={19} color={COLORS.primary} />

                    <Text style={styles.statText}>
                      {formatDistance(routeDetails.distanceKm)}
                    </Text>
                  </View>

                  <View style={styles.statDivider} />

                  <View style={styles.statItem}>
                    <Clock3 size={19} color={COLORS.primary} />

                    <Text style={styles.statText}>
                      {formatDuration(routeDetails.durationMinutes)}
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>

            {/* VEHICLE LIST */}
            <View style={styles.vehicleSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Select Your Vehicle</Text>

                <Text style={styles.vehicleCount}>
                  {VEHICLES.length} options
                </Text>
              </View>

              {loading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={COLORS.accent} />

                  <Text style={styles.loadingText}>
                    Getting vehicle fares...
                  </Text>
                </View>
              )}

              {!loading &&
                !error &&
                vehicleFares.map((vehicle) => {
                  const isSelected = selectedVehicleId === vehicle.id;
                  const imageSource = VEHICLE_IMAGES[vehicle.id];

                  return (
                    <Pressable
                      key={vehicle.id}
                      onPress={() => setSelectedVehicleId(vehicle.id)}
                      style={[
                        styles.vehicleCard,
                        isSelected && styles.selectedVehicleCard,
                      ]}
                    >
                      <View style={styles.vehicleImage}>
                        {imageSource ? (
                          <Image
                            source={imageSource}
                            style={styles.vehiclePhoto}
                            resizeMode="contain"
                          />
                        ) : (
                          <Text style={styles.vehicleEmoji}>
                            {vehicle.icon}
                          </Text>
                        )}
                      </View>

                      <View style={styles.vehicleDetails}>
                        <Text style={styles.vehicleName}>{vehicle.name}</Text>

                        <Text style={styles.vehicleCapacity}>
                          {vehicle.capacity}
                        </Text>
                      </View>

                      <View style={styles.fareContainer}>
                        <Text style={styles.vehicleFare}>
                          ₹{vehicle.totalFare.toLocaleString("en-IN")}
                        </Text>

                        <Text style={styles.fareLabel}>Estimated</Text>
                      </View>

                      {isSelected && (
                        <View style={styles.checkCircle}>
                          <Check size={13} color="#FFFFFF" strokeWidth={3} />
                        </View>
                      )}
                    </Pressable>
                  );
                })}
            </View>

            {/* PRICE NOTE */}
            {!loading && !error && routeDetails && (
              <View style={styles.infoCard}>
                <Info size={17} color="#3478D4" />

                <Text style={styles.infoText}>
                  Prices are indicative and calculated based on road distance
                  and estimated travel time.
                </Text>
              </View>
            )}
          </ScrollView>

          {/* CONTINUE BUTTON */}
          <View style={styles.bottomContainer}>
            <Pressable
              style={[
                styles.continueButton,
                (!selectedVehicle || loading || !!error) &&
                  styles.disabledButton,
              ]}
              disabled={!selectedVehicle || loading || !!error}
              onPress={handleContinue}
            >
              <Text style={styles.continueText}>Continue</Text>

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

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 27,
    borderTopRightRadius: 27,
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 17,
    paddingBottom: 20,
  },

  routeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  routeLocations: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 7,
  },

  routeLocation: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  locationName: {
    flex: 1,
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  routeStats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    backgroundColor: COLORS.background,
    borderRadius: 22,
    paddingHorizontal: 17,
    paddingVertical: 9,
    marginTop: 13,
    gap: 18,
  },

  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  statText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.border,
  },

  routeLoading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingVertical: 14,
  },

  routeLoadingText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  routeError: {
    alignItems: "center",
    paddingTop: 13,
    gap: 8,
  },

  errorText: {
    fontSize: 12,
    color: COLORS.error,
    textAlign: "center",
  },

  retryText: {
    fontSize: 13,
    color: COLORS.accent,
    fontWeight: "700",
  },

  vehicleSection: {
    marginTop: 21,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  vehicleCount: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  vehicleCard: {
    position: "relative",
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1.3,
    borderColor: COLORS.border,
    paddingLeft: 10,
    paddingRight: 18,
    paddingVertical: 12,
    marginBottom: 10,
    gap: 10,
  },

  selectedVehicleCard: {
    borderColor: COLORS.accent,
    borderWidth: 1.7,
    backgroundColor: "#FFFDFC",
  },

  vehicleImage: {
    width: 75,
    height: 59,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  vehiclePhoto: {
    width: 68,
    height: 52,
  },

  vehicleEmoji: {
    fontSize: 37,
  },

  vehicleDetails: {
    flex: 1,
    justifyContent: "center",
  },

  vehicleName: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  vehicleCapacity: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  fareContainer: {
    alignItems: "flex-end",
    justifyContent: "center",
  },

  vehicleFare: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  fareLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  checkCircle: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },

  loadingContainer: {
    paddingVertical: 35,
    alignItems: "center",
    gap: 12,
  },

  loadingText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF1FC",
    borderRadius: 12,
    padding: 11,
    marginTop: 3,
    gap: 8,
  },

  infoText: {
    flex: 1,
    fontSize: 10,
    lineHeight: 15,
    color: COLORS.textPrimary,
  },

  bottomContainer: {
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 12,
    backgroundColor: COLORS.background,
  },

  continueButton: {
    height: 49,
    borderRadius: 25,
    backgroundColor: COLORS.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.45,
  },
});
