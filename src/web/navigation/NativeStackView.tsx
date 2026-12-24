import { FC, ReactNode, useMemo } from "react"
import { View } from "react-native"
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context"
import { StackLayer } from "./StackLayer"

/** Sem barra de status no navegador, esta margem fica no lugar da área segura do celular. */
const TOP_INSET = 12

interface Props {
    state: { index: number, routes: readonly { key: string }[] }
    descriptors: Readonly<Record<string, { render: () => ReactNode }>>
    isPreloaded: (key: string) => boolean
}

/**
 * Pilha de telas do Expo Router na web (o metro.config.js troca a original por esta). A original não
 * tem animação no navegador. Cada tela do app desenha o próprio topo, então não há cabeçalho aqui.
 */
export const NativeStackView: FC<Props> = ({ state, descriptors, isPreloaded }) => {

    // A tela de baixo continua à vista, porque aparece durante a animação.
    const firstVisible = state.index - 1

    const insets = useSafeAreaInsets()
    const webInsets = useMemo(() => ({ ...insets, top: Math.max(insets.top, TOP_INSET) }), [insets])

    return (
        <SafeAreaInsetsContext.Provider value={webInsets}>
            <View className="flex-1 overflow-hidden bg-background">
                {state.routes.map(({ key }, index) => (
                    <StackLayer
                        key={key}
                        isFront={index === state.index}
                        isHidden={index < firstVisible || isPreloaded(key)}
                        isAnimated={index > 0}
                    >
                        {descriptors[key]?.render()}
                    </StackLayer>
                ))}
            </View>
        </SafeAreaInsetsContext.Provider>
    )
}
