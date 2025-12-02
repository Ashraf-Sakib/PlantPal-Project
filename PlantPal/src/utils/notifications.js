export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported'
  try {
    const permission = await Notification.requestPermission()
    return permission
  } catch (err) {
    console.error('Notification permission request failed', err)
    return 'denied'
  }
}

export function showNotification(title, options = {}) {
  if (!('Notification' in window)) return false

  if (Notification.permission === 'granted') {
    // Prefer service worker-based show when available
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((reg) => {
        if (reg.showNotification) {
          reg.showNotification(title, options)
        } else {
          new Notification(title, options)
        }
      })
    } else {
      new Notification(title, options)
    }
    return true
  }
  return false
}
