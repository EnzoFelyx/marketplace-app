import { Linking } from 'react-native'
import { NotificationClickEvent, OneSignal } from 'react-native-onesignal'

const ONESIGNAL_APP_ID = process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID

type SubscriptionListener = (subscriptionId: string | undefined) => void

let isInitialized = false
let isAppReady = false
let pendingDeepLink: string | null = null
let subscriptionId: string | undefined
const subscriptionListeners = new Set<SubscriptionListener>()

const isEnabled = () => isInitialized && Boolean(ONESIGNAL_APP_ID)

const getDeepLink = (event: NotificationClickEvent): string | null => {
  const data = event.notification.additionalData as Record<string, unknown> | undefined
  const deepLink = data?.deepLink

  if (typeof deepLink === 'string' && deepLink.length > 0) {
    return deepLink
  }

  return event.notification.launchURL ?? null
}

const openDeepLink = (url: string) => {
  Linking.openURL(url).catch((error) => {
    console.log(`[OneSignal] - Error opening deep link ${url}:`, error)
  })
}

const handleNotificationClick = (event: NotificationClickEvent) => {
  const deepLink = getDeepLink(event)

  if (!deepLink) return

  // Cold start: o router e a sessão ainda não estão prontos, então guardamos o link
  if (!isAppReady) {
    pendingDeepLink = deepLink
    return
  }

  openDeepLink(deepLink)
}

const setSubscriptionId = (id: string | null | undefined) => {
  subscriptionId = id ?? undefined
  subscriptionListeners.forEach((listener) => listener(subscriptionId))
}

const initialize = () => {
  if (isInitialized) return
  isInitialized = true

  if (!ONESIGNAL_APP_ID) {
    console.log('[OneSignal] - EXPO_PUBLIC_ONESIGNAL_APP_ID is not defined')
    return
  }

  OneSignal.Notifications.addEventListener('click', handleNotificationClick)
  OneSignal.initialize(ONESIGNAL_APP_ID)
  OneSignal.Notifications.requestPermission(false)

  OneSignal.User.pushSubscription.addEventListener('change', ({ current }) => {
    setSubscriptionId(current.id)
  })

  OneSignal.User.pushSubscription
    .getIdAsync()
    .then(setSubscriptionId)
    .catch((error) => console.log('[OneSignal] - Error getting subscription id:', error))
}

const setAppReady = () => {
  isAppReady = true

  if (pendingDeepLink) {
    const deepLink = pendingDeepLink
    pendingDeepLink = null
    openDeepLink(deepLink)
  }
}

const getSubscriptionId = () => subscriptionId

const onSubscriptionChange = (listener: SubscriptionListener) => {
  subscriptionListeners.add(listener)
  return () => {
    subscriptionListeners.delete(listener)
  }
}

const login = (externalId: string) => {
  if (!isEnabled()) return
  OneSignal.login(externalId)
}

const logout = () => {
  if (!isEnabled()) return
  OneSignal.logout()
}

export const oneSignalService = {
  initialize,
  setAppReady,
  getSubscriptionId,
  onSubscriptionChange,
  login,
  logout,
}
