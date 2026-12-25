import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { useTopInset as useNativeTopInset } from "./useTopInset"

/** Na web, o espaço rola junto com o conteúdo, que passa por baixo da barra de status transparente. */
export const useTopInset: typeof useNativeTopInset = () => ({ edges: [], contentTop: useSafeAreaInsets().top })
