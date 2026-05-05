const socket = io('http://localhost:3001');

const contentDiv = document.getElementById('app-content');

document.getElementById('home-btn').addEventListener('click', () => loadContent('home'));
document.getElementById('about-btn').addEventListener('click', () => loadContent('about'));

loadContent('home');

async function loadContent(page) {
    const response = await fetch(`/content/${page}.html`);
    const html = await response.text();

    contentDiv.innerHTML = html;

    if (page === 'home') initNotes();
}

function initNotes() {
    const form = document.getElementById('note-form');
    const input = document.getElementById('note-input');

    const reminderForm = document.getElementById('reminder-form');
    const reminderText = document.getElementById('reminder-text');
    const reminderTime = document.getElementById('reminder-time');

    const list = document.getElementById('notes-list');

    function loadNotes() {
        const notes = JSON.parse(localStorage.getItem('notes') || '[]');

        list.innerHTML = notes.map(note =>
            `<li>${note.text}</li>`
        ).join('');
    }

    function addNote(text, reminder = null) {
        const notes = JSON.parse(localStorage.getItem('notes') || '[]');

        const note = {
            id: Date.now(),
            text,
            reminder
        };

        notes.push(note);

        localStorage.setItem('notes', JSON.stringify(notes));

        loadNotes();

        if (reminder) {
            socket.emit('newReminder', note);
        } else {
            socket.emit('newTask', note);
        }
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        addNote(input.value);
        input.value = '';
    });

    reminderForm.addEventListener('submit', e => {
        e.preventDefault();

        addNote(
            reminderText.value,
            new Date(reminderTime.value).getTime()
        );

        reminderText.value = '';
        reminderTime.value = '';
    });

    loadNotes();
}

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
}