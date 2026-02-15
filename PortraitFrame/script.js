// ===== GLOBAL VARIABLES =====
let currentSlide = 0;
const totalSlides = 6;
let autoplayInterval = null;
let isAutoplayEnabled = true;

// Memory titles for each image
const memoryTitles = [
    "The Beginning",
    "Precious Moments",
    "Golden Days",
    "Timeless Beauty",
    "Sweet Memories",
    "Forever Cherished"
];

// ===== DOM ELEMENTS =====
const backgroundSlides = document.querySelectorAll('.background-slide');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const musicToggle = document.getElementById('musicToggle');
const backgroundMusic = document.getElementById('backgroundMusic');
const volumeSlider = document.getElementById('volumeSlider');
const volumeBtn = document.getElementById('volumeBtn');
const autoplayToggle = document.getElementById('autoplayToggle');
const loadingScreen = document.querySelector('.loading-screen');
const currentNumber = document.querySelector('.current-number');
const memoryTitle = document.getElementById('memoryTitle');
const playIcon = document.querySelector('.play-icon');
const pauseIcon = document.querySelector('.pause-icon');

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    // Preload images
    preloadImages();
    
    // Set initial volume
    backgroundMusic.volume = volumeSlider.value / 100;
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Hide loading screen after a short delay
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        startAutoplay();
    }, 1500);
    
    // Update initial memory title
    updateMemoryTitle();
});

// ===== PRELOAD IMAGES =====
function preloadImages() {
    for (let i = 1; i <= totalSlides; i++) {
        const img = new Image();
        img.src = `img${i}.png`;
    }
}

// ===== EVENT LISTENERS =====
function initializeEventListeners() {
    // Navigation buttons
    prevBtn.addEventListener('click', () => {
        navigateSlide(-1);
        resetAutoplay();
    });
    
    nextBtn.addEventListener('click', () => {
        navigateSlide(1);
        resetAutoplay();
    });
    
    // Dot navigation
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToSlide(index);
            resetAutoplay();
        });
    });
    
    // Music controls
    musicToggle.addEventListener('click', toggleMusic);
    volumeSlider.addEventListener('input', updateVolume);
    volumeBtn.addEventListener('click', toggleMute);
    
    // Autoplay toggle
    autoplayToggle.addEventListener('change', handleAutoplayToggle);
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboard);
    
    // Touch swipe for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        if (touchEndX < touchStartX - swipeThreshold) {
            // Swipe left - next
            navigateSlide(1);
            resetAutoplay();
        }
        if (touchEndX > touchStartX + swipeThreshold) {
            // Swipe right - previous
            navigateSlide(-1);
            resetAutoplay();
        }
    }
}

// ===== SLIDE NAVIGATION =====
function navigateSlide(direction) {
    const previousSlide = currentSlide;
    currentSlide = (currentSlide + direction + totalSlides) % totalSlides;
    updateSlides(previousSlide);
}

function goToSlide(index) {
    if (index === currentSlide) return;
    const previousSlide = currentSlide;
    currentSlide = index;
    updateSlides(previousSlide);
}

function updateSlides(previousIndex) {
    // Remove active class from previous slide
    backgroundSlides[previousIndex].classList.remove('active');
    dots[previousIndex].classList.remove('active');
    
    // Add active class to current slide
    backgroundSlides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    
    // Update counter with smooth animation
    updateCounter();
    
    // Update memory title
    updateMemoryTitle();
    
    // Add subtle animation feedback
    animateTransition();
}

function updateCounter() {
    const formattedNumber = String(currentSlide + 1).padStart(2, '0');
    currentNumber.style.transform = 'translateY(-10px)';
    currentNumber.style.opacity = '0';
    
    setTimeout(() => {
        currentNumber.textContent = formattedNumber;
        currentNumber.style.transform = 'translateY(0)';
        currentNumber.style.opacity = '1';
    }, 300);
}

function updateMemoryTitle() {
    memoryTitle.style.transform = 'translateY(10px)';
    memoryTitle.style.opacity = '0';
    
    setTimeout(() => {
        memoryTitle.textContent = memoryTitles[currentSlide];
        memoryTitle.style.transform = 'translateY(0)';
        memoryTitle.style.opacity = '0.9';
    }, 300);
}

function animateTransition() {
    const controls = document.querySelector('.controls-container');
    controls.style.transform = 'scale(0.98)';
    setTimeout(() => {
        controls.style.transform = 'scale(1)';
    }, 200);
}

// ===== MUSIC CONTROLS =====
function toggleMusic() {
    if (backgroundMusic.paused) {
        backgroundMusic.play().then(() => {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
            musicToggle.setAttribute('aria-label', 'Pause music');
            
            // Add subtle pulse animation to music button
            musicToggle.style.animation = 'pulse 2s infinite';
        }).catch(error => {
            console.log('Audio playback failed:', error);
        });
    } else {
        backgroundMusic.pause();
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
        musicToggle.setAttribute('aria-label', 'Play music');
        musicToggle.style.animation = 'none';
    }
}

function updateVolume() {
    const volume = volumeSlider.value / 100;
    backgroundMusic.volume = volume;
    
    // Update volume icon based on level
    updateVolumeIcon(volume);
}

function updateVolumeIcon(volume) {
    const volumeIcon = volumeBtn.querySelector('.volume-icon');
    if (volume === 0) {
        volumeIcon.innerHTML = `
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <line x1="23" y1="9" x2="17" y2="15"></line>
            <line x1="17" y1="9" x2="23" y2="15"></line>
        `;
    } else if (volume < 0.5) {
        volumeIcon.innerHTML = `
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        `;
    } else {
        volumeIcon.innerHTML = `
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        `;
    }
}

function toggleMute() {
    if (backgroundMusic.volume > 0) {
        backgroundMusic.dataset.previousVolume = backgroundMusic.volume;
        backgroundMusic.volume = 0;
        volumeSlider.value = 0;
        updateVolumeIcon(0);
    } else {
        const previousVolume = backgroundMusic.dataset.previousVolume || 0.7;
        backgroundMusic.volume = previousVolume;
        volumeSlider.value = previousVolume * 100;
        updateVolumeIcon(previousVolume);
    }
}

// ===== AUTOPLAY FUNCTIONALITY =====
function startAutoplay() {
    if (!isAutoplayEnabled) return;
    
    stopAutoplay();
    autoplayInterval = setInterval(() => {
        navigateSlide(1);
    }, 6000); // Change slide every 6 seconds
}

function stopAutoplay() {
    if (autoplayInterval) {
        clearInterval(autoplayInterval);
        autoplayInterval = null;
    }
}

function resetAutoplay() {
    if (isAutoplayEnabled) {
        startAutoplay();
    }
}

function handleAutoplayToggle() {
    isAutoplayEnabled = autoplayToggle.checked;
    
    if (isAutoplayEnabled) {
        startAutoplay();
    } else {
        stopAutoplay();
    }
}

// ===== KEYBOARD NAVIGATION =====
function handleKeyboard(e) {
    switch(e.key) {
        case 'ArrowLeft':
            navigateSlide(-1);
            resetAutoplay();
            break;
        case 'ArrowRight':
            navigateSlide(1);
            resetAutoplay();
            break;
        case ' ':
            e.preventDefault();
            toggleMusic();
            break;
        case 'Escape':
            if (!backgroundMusic.paused) {
                toggleMusic();
            }
            break;
    }
}

// ===== CSS ANIMATION FOR PULSE =====
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% {
            box-shadow: 0 5px 25px rgba(212, 175, 55, 0.3);
        }
        50% {
            box-shadow: 0 5px 35px rgba(212, 175, 55, 0.6);
        }
    }
`;
document.head.appendChild(style);

// ===== VISIBILITY CHANGE HANDLING =====
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause autoplay when tab is not visible
        stopAutoplay();
    } else {
        // Resume autoplay when tab becomes visible
        if (isAutoplayEnabled) {
            startAutoplay();
        }
    }
});

// ===== SMOOTH SCROLL BEHAVIOR =====
window.addEventListener('load', () => {
    document.body.style.overflow = 'hidden';
});

// ===== PERFORMANCE OPTIMIZATION =====
// Debounce resize events
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Recalculate any position-dependent elements if needed
        console.log('Window resized');
    }, 250);
});

// ===== CONSOLE WELCOME MESSAGE =====
console.log('%c✨ Memories Frame ✨', 'font-size: 24px; font-weight: bold; color: #d4af37;');
console.log('%cA beautiful journey through cherished moments', 'font-size: 14px; color: #f4e4c1; font-style: italic;');
console.log('%cKeyboard shortcuts:', 'font-size: 12px; font-weight: bold; color: #d4af37; margin-top: 10px;');
console.log('%c← → : Navigate slides', 'font-size: 11px; color: #f5f1e8;');
console.log('%cSpace : Play/Pause music', 'font-size: 11px; color: #f5f1e8;');
console.log('%cEsc : Pause music', 'font-size: 11px; color: #f5f1e8;');