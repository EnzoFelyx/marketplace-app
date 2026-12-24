import { colors } from "@/styles/colors"
import { FC, ReactNode, Ref, useCallback, useEffect, useImperativeHandle, useState } from "react"
import { Pressable, ScrollView, StyleProp, StyleSheet, TextInput, View, ViewStyle } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated"
import { scheduleOnRN } from "react-native-worklets"
import { useInert } from "./navigation/useInert"

const TRANSITION_MS = 280
/** Distância, em pontos, a partir da qual soltar a folha fecha. */
const CLOSE_DISTANCE = 100
const CLOSED_INDEX = -1

interface SheetMethods {
    snapToIndex: (index: number) => void
    close: () => void
}

interface Props {
    ref?: Ref<SheetMethods>
    snapPoints: string[]
    backgroundStyle?: StyleProp<ViewStyle>
    enablePanDownToClose?: boolean
    onChange?: (index: number) => void
    children: ReactNode
}

/**
 * Entra no lugar do @gorhom/bottom-sheet na web (ver metro.config.js): no navegador, a folha dele sai
 * do lugar quando um campo ganha foco e não fecha até o fim. Só tem o que o app usa.
 */
const BottomSheet: FC<Props> = ({
    ref,
    snapPoints,
    backgroundStyle,
    enablePanDownToClose = true,
    onChange,
    children
}) => {

    const [index, setIndex] = useState(CLOSED_INDEX)
    const isOpen = index > CLOSED_INDEX

    const dragY = useSharedValue(0)
    const dragStyle = useAnimatedStyle(() => ({ transform: [{ translateY: dragY.value }] }))

    const sheetRef = useInert(!isOpen)

    const changeIndex = useCallback((nextIndex: number) => {
        setIndex(nextIndex)
        onChange?.(nextIndex)
    }, [onChange])

    const close = useCallback(() => changeIndex(CLOSED_INDEX), [changeIndex])

    useImperativeHandle(ref, () => ({ snapToIndex: changeIndex, close }), [changeIndex, close])

    useEffect(() => {
        if (isOpen) dragY.value = 0
    }, [isOpen, dragY])

    const pan = Gesture.Pan()
        .enabled(enablePanDownToClose)
        .onUpdate(({ translationY }) => {
            dragY.value = Math.max(0, translationY)
        })
        .onEnd(({ translationY }) => {
            if (translationY > CLOSE_DISTANCE) {
                scheduleOnRN(close)
            } else {
                dragY.value = withTiming(0, { duration: TRANSITION_MS })
            }
        })

    if (!isOpen) return null

    return (
        <View ref={sheetRef} style={StyleSheet.absoluteFill} className="justify-end overflow-hidden">
            <Animated.View
                entering={FadeIn.duration(TRANSITION_MS)}
                exiting={FadeOut.duration(TRANSITION_MS)}
                style={StyleSheet.absoluteFill}
            >
                <Pressable
                    accessibilityLabel="Fechar"
                    tabIndex={-1}
                    onPress={close}
                    style={StyleSheet.absoluteFill}
                    className="bg-black/70"
                />
            </Animated.View>

            <Animated.View
                entering={SlideInDown.duration(TRANSITION_MS)}
                exiting={SlideOutDown.duration(TRANSITION_MS)}
                style={{ height: snapPoints[index] as ViewStyle["height"] }}
            >
                <Animated.View style={[styles.sheet, backgroundStyle, dragStyle]}>
                    <GestureDetector gesture={pan}>
                        <View className="items-center py-3">
                            <View style={styles.handle} />
                        </View>
                    </GestureDetector>
                    {children}
                </Animated.View>
            </Animated.View>
        </View>
    )
}

const styles = StyleSheet.create({
    sheet: { flex: 1, overflow: "hidden" },
    handle: { width: 30, height: 4, borderRadius: 4, backgroundColor: colors.gray[400] },
})

export default BottomSheet

export { ScrollView as BottomSheetScrollView, TextInput as BottomSheetTextInput }

/** O fundo escuro já faz parte da folha acima. */
export const BottomSheetBackdrop = () => null
