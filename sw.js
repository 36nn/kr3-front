const CACHE_NAME = 'notes-cache-v1';

const ASSETS = [
    '/',
    '/index.html',
    '/app.js',
    '/manifest.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});

self.addEventListener('push', event => {
    const data = event.data.json();

    self.registration.showNotification(data.title, {
        body: data.body,
        data: {
            reminderId: data.reminderId
        },
        actions: [
            {
                action: 'snooze',
                title: 'Отложить на 5 минут'
            }
        ]
    });
});

self.addEventListener('notificationclick', event => {
    if (event.action === 'snooze') {
        fetch(`/snooze?reminderId=${event.notification.data.reminderId}`, {
            method: 'POST'
        });
    }

    event.notification.close();
});