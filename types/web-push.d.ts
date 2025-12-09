declare module 'web-push' {
  interface PushSubscription {
    endpoint: string
    keys: {
      p256dh: string
      auth: string
    }
  }

  interface SendNotificationOptions {
    TTL?: number
  }

  function setVapidDetails(mailto: string, publicKey: string, privateKey: string): void
  function sendNotification(
    subscription: PushSubscription,
    payload?: string,
    options?: SendNotificationOptions
  ): Promise<void>

  function generateVAPIDKeys(): { publicKey: string; privateKey: string }

  const webpush: {
    setVapidDetails: typeof setVapidDetails
    sendNotification: typeof sendNotification
    generateVAPIDKeys: typeof generateVAPIDKeys
  }

  export = webpush
}
