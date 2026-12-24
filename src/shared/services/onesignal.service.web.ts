import type { oneSignalService as NativeService } from "./onesignal.service"

// O OneSignal só existe no celular: na demonstração, nenhum dado sai do navegador.
export const oneSignalService: typeof NativeService = {
    initialize: () => {},
    setAppReady: () => {},
    getSubscriptionId: () => undefined,
    onSubscriptionChange: () => () => {},
    login: () => {},
    logout: () => {},
}
