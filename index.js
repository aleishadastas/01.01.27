
const iframeElement = document.getElementById('sc-widget');
const playPauseBtn = document.getElementById('play-pause-btn');
const timeDisplay = document.getElementById('time-display');

let widget;

playPauseBtn.disabled = true;

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function initializePlayer() {
    if (!window.SC || !SC.Widget) {
        setTimeout(initializePlayer, 100);
        return;
    }

    widget = SC.Widget(iframeElement);

    widget.bind(SC.Widget.Events.READY, () => {
        playPauseBtn.disabled = false;
    });

    widget.bind(SC.Widget.Events.PLAY, () => {
        playPauseBtn.textContent = 'Pause';
    });

    widget.bind(SC.Widget.Events.PAUSE, () => {
        playPauseBtn.textContent = 'Play';
    });

    widget.bind(SC.Widget.Events.FINISH, () => {
        playPauseBtn.textContent = 'Play';
        timeDisplay.textContent = '00:00';
    });

    widget.bind(SC.Widget.Events.PLAY_PROGRESS, (data) => {
        timeDisplay.textContent = formatTime(data.currentPosition);
    });
}

playPauseBtn.addEventListener('click', () => {
    if (!widget) return;

    widget.isPaused((paused) => {
        if (paused) {
            widget.play();
        } else {
            widget.pause();
        }
    });
});

initializePlayer();


// Tracklist show / hide
const tracklistToggle = document.getElementById('tracklist-toggle');
const tracklist = document.getElementById('tracklist');

tracklistToggle.addEventListener('click', () => {
    const isVisible = tracklist.style.display !== 'none';

    tracklist.style.display = isVisible ? 'none' : 'block';
    tracklistToggle.textContent = isVisible ? 'Show Tracklist' : 'Hide Tracklist';
});

// Live date and clock
function updateDateTime() {
    const now = new Date();

    const date = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit'
    }).replace(',', '');

    const time = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });

    document.getElementById('live-date').textContent = date;
    document.getElementById('live-clock').textContent = time;
}

// Live date, clock, and temperature
async function updateLocalInfo() {
    const dateDisplay = document.getElementById('live-date');
    const clockDisplay = document.getElementById('live-clock');
    const temperatureDisplay = document.getElementById('live-temperature');

    if (!navigator.geolocation) {
        temperatureDisplay.textContent = '--°';
        return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;

        try {
            const response = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m&temperature_unit=fahrenheit&timezone=auto`
            );

            const data = await response.json();
            const timeZone = data.timezone;

            function updateClock() {
                const now = new Date();

                const date = new Intl.DateTimeFormat('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: '2-digit',
                    timeZone
                }).format(now).replace(',', '');

                const time = new Intl.DateTimeFormat('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                    timeZone
                }).format(now);

                dateDisplay.textContent = date;
                clockDisplay.textContent = time;
            }

            const temperature = Math.round(data.current.temperature_2m);
            temperatureDisplay.textContent = `${temperature}°F`;

            updateClock();
            setInterval(updateClock, 1000);

        } catch (error) {
            temperatureDisplay.textContent = '--°';
        }
    }, () => {
        temperatureDisplay.textContent = '--°';
    });
}

updateLocalInfo();


// Splash screen autoplay
const splashVideo = document.getElementById('splash-video');

splashVideo.muted = true;
splashVideo.defaultMuted = true;
splashVideo.playsInline = true;

function playSplashVideo() {
    splashVideo.play().catch(error => {
        console.log('Video autoplay blocked:', error);
    });
}

playSplashVideo();

splashVideo.addEventListener('loadeddata', playSplashVideo);

// Splash screen transition
window.addEventListener('load', () => {

    playSplashVideo();

    setTimeout(() => {

        document.getElementById('splash-screen')
            .classList.add('fade-out');

        document.getElementById('main-content')
            .classList.add('fade-in');

    }, 2500);

});