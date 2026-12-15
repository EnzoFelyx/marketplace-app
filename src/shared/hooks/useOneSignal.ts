import { useEffect, useRef, useState } from "react"
import { oneSignalService } from "../services/onesignal.service"
import { useUserStore } from "../store/user-store"

/**
 * Retorna o ID da inscrição de push (player ID) do OneSignal.
 * Atualiza sozinho quando a inscrição muda, já que o ID pode chegar depois do init.
 */
export const useOneSignal = () => {

    const [playerId, setPlayerId] = useState<string | undefined>(oneSignalService.getSubscriptionId())

    useEffect(() => {
        setPlayerId(oneSignalService.getSubscriptionId())
        return oneSignalService.onSubscriptionChange(setPlayerId)
    }, [])

    return {
        playerId
    }
}

/**
 * Configura o OneSignal uma única vez. Use apenas no layout raiz.
 */
export const useOneSignalSetup = () => {

    const userId = useUserStore((state) => state.user?.id)
    const [hasHydrated, setHasHydrated] = useState(useUserStore.persist.hasHydrated())
    const previousUserId = useRef<string | undefined>(undefined)

    useEffect(() => {
        oneSignalService.initialize()
    }, [])

    useEffect(() => {
        if (hasHydrated) return
        return useUserStore.persist.onFinishHydration(() => setHasHydrated(true))
    }, [hasHydrated])

    // Só abre o deep link pendente depois que a sessão foi carregada do storage
    useEffect(() => {
        if (hasHydrated) {
            oneSignalService.setAppReady()
        }
    }, [hasHydrated])

    useEffect(() => {
        if (!hasHydrated) return

        if (userId) {
            oneSignalService.login(userId)
        } else if (previousUserId.current) {
            oneSignalService.logout()
        }

        previousUserId.current = userId
    }, [userId, hasHydrated])
}
