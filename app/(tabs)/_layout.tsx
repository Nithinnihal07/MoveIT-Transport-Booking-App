import { Pressable, StyleSheet, Text, View } from "react-native";

import { Tabs, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ClipboardList, Home } from "lucide-react-native";

import { COLORS } from "../../constants/colors";

function CustomTabBar({ state }: any) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const tabs = [
    {
      name: "index",
      label: "Home",
      Icon: Home,
      href: "/(tabs)",
    },
    {
      name: "orders",
      label: "Orders",
      Icon: ClipboardList,
      href: "/(tabs)/orders",
    },
  ];

  return (
    <View
      style={[
        styles.tabBarWrapper,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const routeIndex = state?.routes?.findIndex(
            (route: any) => route.name === tab.name
          );

          if (routeIndex === undefined || routeIndex === -1) {
            return null;
          }

          const focused = state.index === routeIndex;
          const color = focused ? COLORS.accent : COLORS.primary;
          const Icon = tab.Icon;

          const onPress = () => {
            if (!focused) {
              router.navigate(tab.href as any);
            }
          };

          return (
            <Pressable key={tab.name} onPress={onPress} style={styles.tabItem}>
              <Icon
                size={23}
                color={color}
                strokeWidth={focused ? 2.5 : 1.9}
                fill={focused && tab.name === "index" ? color : "none"}
              />

              <Text
                style={[
                  styles.tabLabel,
                  { color },
                  focused && styles.activeLabel,
                ]}
              >
                {tab.label}
              </Text>

              <View
                style={[styles.activeIndicator, { opacity: focused ? 1 : 0 }]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />

      <Tabs.Screen name="orders" options={{ title: "Orders" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: "absolute",
    bottom: 0,
    left: 10,
    right: 10,
    backgroundColor: "transparent",
  },

  tabBar: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
    paddingHorizontal: 8,
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.07,
    shadowRadius: 9,
    elevation: 8,
  },

  tabItem: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 7,
  },

  tabLabel: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 4,
  },

  activeLabel: {
    fontWeight: "700",
  },

  activeIndicator: {
    position: "absolute",
    bottom: 2,
    width: 43,
    height: 3,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
});
