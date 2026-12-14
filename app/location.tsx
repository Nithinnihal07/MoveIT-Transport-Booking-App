import { useEffect, useRef, useState } from "react";

import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { ArrowLeft, ArrowRight, MapPin, Search, X } from "lucide-react-native";

import { COLORS } from "../constants/colors";
import { searchLocations } from "../services/locationServices";

import type { AddressResult, SelectedLocation } from "../types/location";

type FieldType = "pickup" | "drop";

export default function LocationScreen() {
  const router = useRouter();

  const [activeField, setActiveField] = useState<FieldType>("pickup");

  const [pickupQuery, setPickupQuery] = useState("");
  const [dropQuery, setDropQuery] = useState("");

  const [pickup, setPickup] = useState<SelectedLocation | null>(null);
  const [drop, setDrop] = useState<SelectedLocation | null>(null);

  const [suggestions, setSuggestions] = useState<AddressResult[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchVersion, setSearchVersion] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const pickupInputRef = useRef<TextInput>(null);
  const dropInputRef = useRef<TextInput>(null);
  const requestIdRef = useRef(0);

  const activeQuery = activeField === "pickup" ? pickupQuery : dropQuery;

  // ADDRESS SEARCH WITH 500MS DEBOUNCE
  useEffect(() => {
    if (!showSuggestions) {
      setSuggestions([]);
      setLoading(false);
      setError("");
      return;
    }

    const query = activeQuery.trim();
    const selectedLocation = activeField === "pickup" ? pickup : drop;

    if (selectedLocation && selectedLocation.displayName === query) {
      setSuggestions([]);
      setLoading(false);
      setError("");
      return;
    }

    if (query.length < 3) {
      setSuggestions([]);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError("");
    setSuggestions([]);

    const timer = setTimeout(async () => {
      try {
        const results = await searchLocations(query, controller.signal);

        if (!controller.signal.aborted && requestId === requestIdRef.current) {
          setSuggestions(results);
          setError("");
        }
      } catch (err: any) {
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return;
        }

        setSuggestions([]);

        if (err.response) {
          setError("Unable to search addresses right now. Please try again.");
        } else if (err.code === "ECONNABORTED") {
          setError("Request timed out. Please try again.");
        } else {
          setError("Network error. Check your internet connection.");
        }
      } finally {
        if (!controller.signal.aborted && requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeQuery, activeField, searchVersion, pickup, drop, showSuggestions]);

  // SELECT ADDRESS (Single-tap reliable)
  const handleSelectAddress = (item: AddressResult) => {
    requestIdRef.current += 1;

    const selectedLocation: SelectedLocation = {
      name: item.display_name.split(",")[0],
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      displayName: item.display_name,
    };

    // Clear suggestions immediately on first tap
    setSuggestions([]);
    setLoading(false);
    setError("");

    if (activeField === "pickup") {
      setPickup(selectedLocation);
      setPickupQuery(item.display_name);

      setActiveField("drop");
      setDrop(null);
      setDropQuery("");
      setShowSuggestions(true);

      // Focus drop input smoothly after state settles
      setTimeout(() => {
        dropInputRef.current?.focus();
      }, 50);
    } else {
      setDrop(selectedLocation);
      setDropQuery(item.display_name);
      setShowSuggestions(false);
      Keyboard.dismiss();
    }
  };

  // CLEAR INPUT
  const handleClear = (field: FieldType) => {
    requestIdRef.current += 1;

    if (field === "pickup") {
      setPickup(null);
      setPickupQuery("");
      setActiveField("pickup");
      setTimeout(() => pickupInputRef.current?.focus(), 50);
    } else {
      setDrop(null);
      setDropQuery("");
      setActiveField("drop");
      setTimeout(() => dropInputRef.current?.focus(), 50);
    }

    setSuggestions([]);
    setError("");
    setLoading(false);
    setShowSuggestions(true);
  };

  // CONTINUE TO VEHICLE SCREEN
  const handleContinue = () => {
    if (!pickup || !drop) return;

    Keyboard.dismiss();

    router.push({
      pathname: "/vehicle",
      params: {
        pickup: JSON.stringify(pickup),
        drop: JSON.stringify(drop),
      },
    });
  };

  // LOCATION INPUT
  const renderLocationInput = (
    field: FieldType,
    title: string,
    placeholder: string,
    value: string,
    color: string
  ) => {
    const isActive = activeField === field;
    const ref = field === "pickup" ? pickupInputRef : dropInputRef;

    return (
      <Pressable
        style={[styles.locationCard, isActive && styles.activeLocationCard]}
        onPress={() => {
          setActiveField(field);
          setSuggestions([]);
          setError("");
          setShowSuggestions(true);
          setSearchVersion((v) => v + 1);
          ref.current?.focus();
        }}
      >
        <View style={[styles.locationIcon, { backgroundColor: color + "18" }]}>
          <MapPin size={23} color={color} />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.fieldTitle}>{title}</Text>

          <TextInput
            ref={ref}
            style={styles.textInput}
            placeholder={placeholder}
            placeholderTextColor={COLORS.placeholder}
            value={value}
            onChangeText={(text) => {
              requestIdRef.current += 1;

              if (field === "pickup") {
                setPickupQuery(text);
                setPickup(null);
              } else {
                setDropQuery(text);
                setDrop(null);
              }

              setActiveField(field);
              setShowSuggestions(true);
              setError("");
            }}
            onFocus={() => {
              setActiveField(field);
              setShowSuggestions(true);
              setError("");
            }}
            returnKeyType="search"
            autoCorrect={false}
          />
        </View>

        {value.length > 0 && (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              handleClear(field);
            }}
            style={styles.clearButton}
          >
            <X size={19} color={COLORS.textSecondary} />
          </Pressable>
        )}
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={23} color="#FFFFFF" />
          </Pressable>

          <Text style={styles.headerTitle}>Select Location</Text>

          <View style={styles.headerRight}>
            <MapPin size={22} color={COLORS.accent} />
          </View>
        </View>

        {/* CONTENT */}
        <View style={styles.content}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* LOCATION INPUTS */}
            <View style={styles.locationInputs}>
              {renderLocationInput(
                "pickup",
                "Pickup Location",
                "Search pickup address...",
                pickupQuery,
                "#F59E0B"
              )}

              <View style={styles.connector}>
                <View style={styles.connectorLine} />
              </View>

              {renderLocationInput(
                "drop",
                "Drop Location",
                "Search drop address...",
                dropQuery,
                "#3478D4"
              )}
            </View>

            {/* SELECTED ADDRESSES */}
            {(pickup || drop) && (
              <View style={styles.selectedSection}>
                <Text style={styles.sectionTitle}>Selected Locations</Text>

                {pickup && (
                  <View style={styles.selectedItem}>
                    <MapPin size={17} color="#F59E0B" />
                    <Text style={styles.selectedText} numberOfLines={2}>
                      {pickup.displayName}
                    </Text>
                  </View>
                )}

                {drop && (
                  <View style={styles.selectedItem}>
                    <MapPin size={17} color="#3478D4" />
                    <Text style={styles.selectedText} numberOfLines={2}>
                      {drop.displayName}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* SUGGESTIONS */}
            {showSuggestions && (
              <View style={styles.suggestionsSection}>
                <Text style={styles.sectionTitle}>
                  {activeField === "pickup"
                    ? "Pickup Suggestions"
                    : "Drop Suggestions"}
                </Text>

                {loading && (
                  <View style={styles.stateContainer}>
                    <ActivityIndicator size="small" color={COLORS.accent} />
                    <Text style={styles.stateText}>Searching addresses...</Text>
                  </View>
                )}

                {!loading && error.length > 0 && (
                  <View style={styles.stateContainer}>
                    <Text style={styles.errorText}>{error}</Text>

                    <Pressable onPress={() => setSearchVersion((v) => v + 1)}>
                      <Text style={styles.retryText}>Try again</Text>
                    </Pressable>
                  </View>
                )}

                {!loading &&
                  !error &&
                  activeQuery.trim().length >= 3 &&
                  suggestions.length === 0 && (
                    <View style={styles.stateContainer}>
                      <Text style={styles.stateText}>
                        No addresses found. Try another search.
                      </Text>
                    </View>
                  )}

                {!loading &&
                  suggestions.map((item) => (
                    <Pressable
                      key={item.place_id}
                      style={styles.suggestionItem}
                      onPress={() => handleSelectAddress(item)}
                    >
                      <View style={styles.suggestionIcon}>
                        <MapPin size={19} color={COLORS.primary} />
                      </View>

                      <Text style={styles.suggestionText} numberOfLines={2}>
                        {item.display_name}
                      </Text>

                      <ArrowRight size={17} color={COLORS.textSecondary} />
                    </Pressable>
                  ))}

                {!loading && !error && activeQuery.trim().length < 3 && (
                  <View style={styles.emptyContainer}>
                    <Search size={22} color={COLORS.textSecondary} />
                    <Text style={styles.emptyText}>
                      Start typing at least 3 characters
                    </Text>
                  </View>
                )}
              </View>
            )}
          </ScrollView>

          {/* CONTINUE BUTTON */}
          <View style={styles.bottomContainer}>
            <Pressable
              style={[
                styles.continueButton,
                (!pickup || !drop) && styles.disabledButton,
              ]}
              disabled={!pickup || !drop}
              onPress={handleContinue}
            >
              <Text style={styles.continueText}>Continue</Text>

              <ArrowRight size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    alignItems: "center",
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 27,
    borderTopRightRadius: 27,
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 20,
  },

  locationInputs: {
    gap: 0,
  },

  locationCard: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activeLocationCard: {
    borderColor: COLORS.accent,
  },

  locationIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  inputContainer: {
    flex: 1,
    marginLeft: 11,
  },

  fieldTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 4,
  },

  textInput: {
    padding: 0,
    fontSize: 12,
    color: COLORS.textPrimary,
    minHeight: 20,
  },

  clearButton: {
    padding: 6,
  },

  connector: {
    height: 14,
    paddingLeft: 32,
    justifyContent: "center",
  },

  connectorLine: {
    width: 1,
    height: 14,
    backgroundColor: COLORS.border,
  },

  selectedSection: {
    marginTop: 24,
  },

  suggestionsSection: {
    marginTop: 24,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginBottom: 12,
  },

  selectedItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },

  selectedText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textPrimary,
  },

  suggestionItem: {
    minHeight: 57,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    paddingVertical: 10,
    gap: 11,
  },

  suggestionIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  suggestionText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textPrimary,
  },

  stateContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 25,
    gap: 9,
  },

  stateText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "center",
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

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 30,
    gap: 10,
  },

  emptyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  bottomContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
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

  disabledButton: {
    opacity: 0.45,
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
