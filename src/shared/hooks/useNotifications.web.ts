import type { useNotifications as useNativeNotifications } from "./useNotifications"

// Sem notificações na web, também não há toque em notificação para abrir uma tela.
export const useNotifications: typeof useNativeNotifications = () => ({})
