import { colors } from "@/styles/colors"
import { Ionicons } from "@expo/vector-icons"
import type { BottomTabBarProps } from "expo-router/js-tabs"
import { ComponentProps, FC } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"

const ICON_SIZE = 25
/** Distância até a borda quando não há indicador de início embaixo. */
const MIN_BOTTOM = 16
/** No iPhone, as abas entram um pouco na área segura. */
const SAFE_AREA_OVERLAP = 13

type IconName = ComponentProps<typeof Ionicons>["name"]

const TAB_ICONS: Record<string, { default: IconName, selected: IconName }> = {
    home: { default: "storefront-outline", selected: "storefront" },
    orders: { default: "clipboard-outline", selected: "clipboard" },
    cart: { default: "cart-outline", selected: "cart" },
}

/** Abas flutuantes da web, com o visual das abas nativas do iPhone (_layout.ios.tsx). */
export const FloatingTabBar: FC<BottomTabBarProps> = ({ state, descriptors, insets, navigateToTab }) => (
    <View
        className="absolute left-0 right-0 items-center"
        style={{ bottom: Math.max(insets.bottom - SAFE_AREA_OVERLAP, MIN_BOTTOM) }}
        pointerEvents="box-none"
    >
        <View role="tablist" className="flex-row p-[4px] rounded-full" style={styles.bar}>
            {state.routes.map(({ key, name }, index) => {
                const isSelected = index === state.index
                const icon = TAB_ICONS[name]
                const color = isSelected ? colors["purple-base"] : colors.black

                return (
                    <Pressable
                        key={key}
                        role="tab"
                        aria-selected={isSelected}
                        onPress={() => navigateToTab(key)}
                        className={`w-[94px] h-[54px] rounded-full items-center justify-center ${isSelected ? "bg-black/10" : ""}`}
                    >
                        <Ionicons name={isSelected ? icon.selected : icon.default} size={ICON_SIZE} color={color} />
                        <Text className="text-[10px] font-semibold" style={{ color }}>
                            {descriptors[key].options.title}
                        </Text>
                    </Pressable>
                )
            })}
        </View>
    </View>
)

const styles = StyleSheet.create({
    bar: {
        backgroundColor: "rgba(255, 255, 255, 0.72)",
        backdropFilter: "blur(16px)",
        boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.06), 0 6px 20px rgba(0, 0, 0, 0.1)",
    } as object,
})
