self.addEventListener('push', event => {
	let data = {};
	try {
		data = event.data ? event.data.json() : {};
	} catch (e) {
		data = { title: 'Yummy Catering', body: event.data ? event.data.text() : '' };
	}

	event.waitUntil(
		self.registration.showNotification(data.title || 'Yummy Catering', {
			body: data.body || '',
			icon: '/wp-content/uploads/icon-192.png',
			data: data.url
		})
	);
});

self.addEventListener('notificationclick', event => {
	event.notification.close();
	if (event.notification.data) {
		event.waitUntil(clients.openWindow(event.notification.data));
	}
});
