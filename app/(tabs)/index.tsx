import {
  ImageBackground,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import ServiceCard from "../../components/home/ServiceCard";
import { COLORS } from "../../constants/colors";

import ArrowCircle from "../../assets/svg/arrow-circle.svg";
import LogoTruck from "../../assets/svg/logo-truck.svg";
import NotificationBell from "../../assets/svg/notification-bell.svg";
import PickupPin from "../../assets/svg/pickup-pin.svg";
import PromoParcels from "../../assets/svg/promo-parcels.svg";

export default function HomeScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();

  const handlePickupPress = () => {
    router.push("/location");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <LogoTruck width={57} height={34} />

            <Text style={styles.logoText}>
              <Text style={styles.logoMove}>Move</Text>
              <Text style={styles.logoIt}>It</Text>
            </Text>
          </View>

          <Pressable style={styles.notificationButton}>
            <NotificationBell width={25} height={25} />
          </Pressable>
        </View>

        {/* HERO BANNER */}
        <ImageBackground
          source={require("../../assets/images/home-banner.webp")}
          style={[styles.banner, { width: screenWidth }]}
          resizeMode="cover"
        >
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>
              Move anything.{"\n"}
              Anywhere.
            </Text>

            <Text style={styles.bannerSubtitle}>
              Reliable goods transport{"\n"}
              at your fingertips.
            </Text>
          </View>
        </ImageBackground>

        {/* MAIN CONTENT */}
        <View style={styles.mainContent}>
          {/* PICKUP LOCATION */}
          <Pressable style={styles.pickupCard} onPress={handlePickupPress}>
            <View style={styles.pickupIconContainer}>
              <PickupPin width={25} height={29} />
            </View>

            <View style={styles.pickupTextContainer}>
              <Text style={styles.pickupTitle}>Pickup Location</Text>

              <Text style={styles.pickupSubtitle}>Select pickup location</Text>
            </View>

            <Text style={styles.pickupArrow}>›</Text>
          </Pressable>

          {/* SERVICES */}
          <View style={styles.servicesSection}>
            <Text style={styles.sectionTitle}>Our Services</Text>

            <View style={styles.servicesRow}>
              <ServiceCard
                title="Trucks"
                subtitle="Heavy loads"
                type="trucks"
                onPress={handlePickupPress}
              />

              <ServiceCard
                title="2 Wheeler"
                subtitle="Small parcels"
                type="bike"
                onPress={handlePickupPress}
              />

              <ServiceCard
                title="Rental"
                subtitle="Flexible plans"
                type="rental"
                onPress={handlePickupPress}
              />
            </View>
          </View>

          {/* PROMO BANNER */}
          <View style={styles.promoCard}>
            <View style={styles.promoTextContainer}>
              <Text style={styles.promoTitle}>Fast. Safe. Reliable.</Text>

              <Text style={styles.promoSubtitle}>
                Your trusted transport{"\n"}
                partner.
              </Text>
            </View>

            <View style={styles.promoImageContainer}>
              <PromoParcels width={104} height={104} />
            </View>

            <View style={styles.promoArrow}>
              <ArrowCircle width={37} height={37} />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },

  scrollView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
    alignItems: "stretch",
    paddingBottom: 20,
  },

  // HEADER
  header: {
    width: "100%",
    height: 62,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },

  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  logoText: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  logoMove: {
    color: "#FFFFFF",
  },

  logoIt: {
    color: COLORS.accent,
  },

  notificationButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  // BANNER
  banner: {
    aspectRatio: 1672 / 941,
    justifyContent: "center",
    overflow: "hidden",
  },

  bannerContent: {
    paddingHorizontal: 22,
    paddingTop: 5,
    transform: [{ translateY: -16 }],
  },

  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  bannerSubtitle: {
    color: "#FFFFFF",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "500",
    marginTop: 9,
  },

  // MAIN CONTENT
  mainContent: {
    width: "100%",
    paddingHorizontal: 14,
    marginTop: 18,
  },

  // PICKUP LOCATION
  pickupCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 7,
    elevation: 3,
  },

  pickupIconContainer: {
    width: 37,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  pickupTextContainer: {
    flex: 1,
    marginLeft: 9,
  },

  pickupTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  pickupSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  pickupArrow: {
    fontSize: 30,
    lineHeight: 32,
    color: COLORS.primary,
    marginLeft: 8,
  },

  // SERVICES
  servicesSection: {
    marginTop: 20,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginBottom: 12,
  },

  servicesRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 10,
  },

  // PROMO
  // PROMO
  promoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFE5BF",
    paddingLeft: 18,
    paddingRight: 16,
    paddingVertical: 18,
    borderRadius: 17,
    marginTop: 24,
    minHeight: 112,
    overflow: "hidden",
    position: "relative",
  },

  promoTextContainer: {
    flex: 1,
    paddingRight: 115, // Prevents text from overlapping the boxes
    zIndex: 2,
  },

  promoTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  promoSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textPrimary,
    marginTop: 6,
  },

  promoImageContainer: {
    position: "absolute",
    right: 54,
    bottom: -2, // Anchors the boxes flush to the bottom edge
    zIndex: 1,
  },

  promoArrow: {
    marginLeft: "auto",
    zIndex: 2,
  },
});
