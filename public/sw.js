self.addEventListener('message', event => {
  const data = event.data
  self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/icon.png', // ganti icon sesuai kamu
    data: { url: data.url },
    actions: [{ action: 'view', title: 'Lihat' }]
  })
})

self.addEventListener('notificationclick', function(event) {
  event.notification.close()
  if (event.action === 'view') {
    event.waitUntil(clients.openWindow(event.notification.data.url))
  }
})
