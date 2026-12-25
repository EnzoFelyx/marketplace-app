import { Edge } from "react-native-safe-area-context"

interface TopInset {
    /** Lados que a SafeAreaView da tela protege. */
    edges: Edge[]
    /** Espaço no começo do conteúdo que rola. */
    contentTop: number
}

/** Onde fica a área segura do topo nas telas que rolam. No celular, a SafeAreaView cuida dela. */
export const useTopInset = (): TopInset => ({ edges: ["top"], contentTop: 0 })
