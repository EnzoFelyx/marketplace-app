import { FC, ReactNode } from "react"
import { StyleSheet, View } from "react-native"
import Animated, { SlideInRight, SlideOutRight } from "react-native-reanimated"
import { useInert } from "./useInert"

const TRANSITION_MS = 280

interface Props {
    /** Na frente: recebe toques e teclado. As de trás ficam montadas, sem foco. */
    isFront: boolean
    isHidden: boolean
    /** A primeira tela não entra deslizando. */
    isAnimated: boolean
    children: ReactNode
}

/** Uma tela da pilha na web: entra da direita e sai por onde veio, como no iOS. */
export const StackLayer: FC<Props> = ({ isFront, isHidden, isAnimated, children }) => {

    const ref = useInert(!isFront)

    return (
        <Animated.View
            ref={ref}
            entering={isAnimated ? SlideInRight.duration(TRANSITION_MS) : undefined}
            exiting={isAnimated ? SlideOutRight.duration(TRANSITION_MS) : undefined}
            style={[StyleSheet.absoluteFill, isHidden ? styles.hidden : null]}
        >
            <View className="flex-1 bg-background">{children}</View>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    hidden: { display: "none" },
})
