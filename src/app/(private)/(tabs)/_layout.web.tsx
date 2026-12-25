import { FloatingTabBar } from "@/web/navigation/FloatingTabBar";
import { Tabs } from "expo-router/js-tabs";

export default function TabLayout() {

    return <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <FloatingTabBar {...props} />}
    >
        <Tabs.Screen name="home" options={{ title: "PRODUTOS" }} />
        <Tabs.Screen name="orders" options={{ title: "PEDIDOS" }} />
        <Tabs.Screen name="cart" options={{ title: "CARRINHO" }} />
    </Tabs>
}
