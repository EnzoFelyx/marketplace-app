import type { localNotificationsService as NativeService } from "./local-notifications.service"

// O navegador não agenda notificações locais: na demonstração, os lembretes não fazem nada.
export const localNotificationsService: typeof NativeService = {
    scheduleCartReminder: async () => {},
    cancelCartReminder: async () => {},
    requestPermissions: async () => false,
    setupNotificationChannel: async () => {},
    scheduleFeedbackNotification: async () => {},
    cancelNotifications: async () => {},
    NOTIFICATION_IDS: {
        CART_REMINDER: "cart-reminder",
        PURCHASE_FEEDBACK: "purchase-feedback",
    },
}
