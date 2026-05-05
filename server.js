const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const webpush = require('web-push');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

const server = http.createServer(app);
const io = socketIo(server);

let subscriptions = [];
const reminders = new Map();

const vapidKeys = webpush.generateVAPIDKeys();

webpush.setVapidDetails(
    'mailto:test@test.com',
    vapidKeys.publicKey,
    vapidKeys.privateKey
);

io.on('connection', socket => {

    socket.on('newTask', task => {
        io.emit('taskAdded', task);
    });

    socket.on('newReminder', reminder => {
        const delay = reminder.reminder - Date.now();

        const timeoutId = setTimeout(() => {
            const payload = JSON.stringify({
                title: 'Напоминание',
                body: reminder.text,
                reminderId: reminder.id
            });

            subscriptions.forEach(sub =>
                webpush.sendNotification(sub, payload)
            );

        }, delay);

        reminders.set(reminder.id, {
            timeoutId,
            text: reminder.text
        });
    });

});

app.post('/subscribe', (req, res) => {
    subscriptions.push(req.body);
    res.sendStatus(201);
});

app.post('/snooze', (req, res) => {
    const id = parseInt(req.query.reminderId);

    if (!reminders.has(id)) return res.sendStatus(404);

    const reminder = reminders.get(id);

    clearTimeout(reminder.timeoutId);

    const timeoutId = setTimeout(() => {}, 300000);

    reminders.set(id, {
        ...reminder,
        timeoutId
    });

    res.sendStatus(200);
});

server.listen(3001, () => {
    console.log('http://localhost:3001');
});