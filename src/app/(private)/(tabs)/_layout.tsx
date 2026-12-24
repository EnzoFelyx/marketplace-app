import { colors } from "@/styles/colors";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router/js-tabs";
import { ComponentProps } from "react";
import { ColorValue, Platform } from "react-native";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

const TAB_ICON_SIZE = 25;

// No navegador não há a barra de gestos do sistema embaixo das abas
const TAB_BAR_HEIGHT = Platform.OS === "web" ? 84 : 110;

// No RN 0.88 o ColorValue aceita null e number; o Ionicons só aceita string
const TabBarIcon = ({ name, color }: { name: IoniconName; color: ColorValue }) => (
    <Ionicons color={typeof color === "string" ? color : undefined} name={name} size={TAB_ICON_SIZE} />
);

export default function TabLayout() {

    return <Tabs
        screenOptions={{
            headerShown: false,
            tabBarStyle: {
                height: TAB_BAR_HEIGHT,
                paddingTop: 16,
            }
        }}
    >
        <Tabs.Screen name="home" options={{
            title: "PRODUTOS",
            tabBarActiveTintColor: colors["purple-base"],
            tabBarIcon: ({ color }) => <TabBarIcon color={color} name="storefront-outline" />,
            tabBarLabelStyle: {
                fontSize: 14,
                marginTop: 4,
            },
        }} />

          <Tabs.Screen name="orders" options={{
            title: "PEDIDOS",
            tabBarActiveTintColor: colors["purple-base"],
            tabBarIcon: ({ color }) => <TabBarIcon color={color} name="clipboard-outline" />,
            tabBarLabelStyle: {
                fontSize: 14,
                marginTop: 4,
            },
        }} />

          <Tabs.Screen name="cart" options={{
            title: "CARRINHO",
            tabBarActiveTintColor: colors["purple-base"],
            tabBarIcon: ({ color }) => <TabBarIcon color={color} name="cart-outline" />,
            tabBarLabelStyle: {
                fontSize: 14,
                marginTop: 4,
            },
        }} />

    </Tabs>
}