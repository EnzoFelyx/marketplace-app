import { ComponentRef, useEffect, useRef } from "react"
import { View } from "react-native"

/** Tira do teclado e do leitor de tela o que está atrás da tela da frente. */
export const useInert = (isInert: boolean) => {

    const ref = useRef<ComponentRef<typeof View>>(null)

    useEffect(() => {
        // Na web, a ref de um View é o elemento da página.
        const element: unknown = ref.current
        if (element instanceof HTMLElement) {
            element.inert = isInert
        }
    }, [isInert])

    return ref
}
