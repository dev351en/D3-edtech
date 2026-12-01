self.addEventListener('push', (event) => {
  if (!event.data) return;
  const { title, body, id, destination, itemId } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag: id,
      icon: '/images/logo-light.png',
      data: { destination, itemId },
    })
  );
});
self.addEventListener('notificationclick', (event) => {
  const { destination, itemId } = event.notification.data || {};
  event.notification.close();
  event.waitUntil(
    clients.openWindow(
      '/?' +
        new URLSearchParams({
          section: destination || 'notices',
          item: itemId || '',
        }) +
        '#signin'
    )
  );
});
