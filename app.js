// Éléments DOM
const welcome = document.getElementById("welcome")
const startBtn = document.getElementById("startBtn")
const resetBtn = document.getElementById("resetBtn")
const gameContainer = document.getElementById("gameContainer")
const game = document.getElementById("game")
const scoreDisplay = document.getElementById("score")
const timerDisplay = document.getElementById("timer")
const levelDisplay = document.getElementById("level")
const musicStatus = document.getElementById("musicStatus")
const gameStats = document.getElementById("gameStats")
const accuracy = document.getElementById("accuracy")
const avgReaction = document.getElementById("avgReaction")

// Preview elements
const previewTarget = document.getElementById("previewTarget")
const previewArea = document.getElementById("previewArea")

// Inputs de configuration
const delayInput = document.getElementById("delayInput")
const sizeInput = document.getElementById("sizeInput")
const speedInput = document.getElementById("speedInput")
const sensitivityInput = document.getElementById("sensitivityInput")
const difficultySelect = document.getElementById("difficultySelect")
const musicUrlInput = document.getElementById("musicUrl")
const gameDurationInput = document.getElementById("gameDurationInput")
const enableTrapsInput = document.getElementById("enableTraps")

// Affichage des valeurs
const delayValue = document.getElementById("delayValue")
const sizeValue = document.getElementById("sizeValue")
const speedValue = document.getElementById("speedValue")
const sensitivityValue = document.getElementById("sensitivityValue")
const gameDurationValue = document.getElementById("gameDurationValue")

// Écrans de jeu
const pauseMenu = document.getElementById("pauseMenu")
const resumeBtn = document.getElementById("resumeBtn")
const quitBtn = document.getElementById("quitBtn")
const restartBtn = document.getElementById("restartBtn")
const changeMusicBtn = document.getElementById("changeMusicBtn")
const pauseMusicUrl = document.getElementById("pauseMusicUrl")
const volumeInput = document.getElementById("volumeInput")
const volumeValue = document.getElementById("volumeValue")
const gameOverScreen = document.getElementById("gameOverScreen")
const playAgainBtn = document.getElementById("playAgainBtn")
const backToMenuBtn = document.getElementById("backToMenuBtn")

// Statistiques finales
const finalScore = document.getElementById("finalScore")
const finalAccuracy = document.getElementById("finalAccuracy")
const finalReaction = document.getElementById("finalReaction")
const bestScore = document.getElementById("bestScore")

// Variables de jeu
let gameState = {
    score: 0,
    gameTime: 60,
    isPlaying: false,
    isPaused: false,
    targets: [],
    crosshair: null,
    gameTimer: null,
    targetTimer: null,
    musicIframe: null,
    stats: {
        totalShots: 0,
        hits: 0,
        reactionTimes: [],
        targetStartTime: 0
    }
}

// Configuration par défaut
const defaultSettings = {
    1: { delay: 1500, size: 70, speed: 0, sensitivity: 1 },
    2: { delay: 1000, size: 50, speed: 50, sensitivity: 1 },
    3: { delay: 700, size: 40, speed: 100, sensitivity: 1.5 },
    4: { delay: 500, size: 30, speed: 200, sensitivity: 2 }
}

// Initialisation
function init() {
    loadBestScore()
    setupEventListeners()
    updateSliderValues()
    applyDifficulty(Number(difficultySelect.value))
}

// Configuration des événements
function setupEventListeners() {
    // Sliders
    delayInput.addEventListener("input", () => updateSliderValue("delay"))
    sizeInput.addEventListener("input", () => {
        updateSliderValue("size")
        updatePreview()
    })
    speedInput.addEventListener("input", () => {
        updateSliderValue("speed")
        updatePreview()
    })
    sensitivityInput.addEventListener("input", () => {
        updateSliderValue("sensitivity")
        updatePreview()
    })
    gameDurationInput.addEventListener("input", () => updateSliderValue("gameDuration"))
    
    // Boutons
    startBtn.addEventListener("click", startGame)
    resetBtn.addEventListener("click", resetSettings)
    resumeBtn.addEventListener("click", resumeGame)
    quitBtn.addEventListener("click", quitGame)
    playAgainBtn.addEventListener("click", playAgain)
    backToMenuBtn.addEventListener("click", backToMenu)
    
    // Difficulté
    difficultySelect.addEventListener("change", () => {
        applyDifficulty(Number(difficultySelect.value))
        updatePreview()
    })
    
    // Checkbox pièges
    enableTrapsInput.addEventListener("change", () => {
        updatePreview()
    })
    
    // Contrôles clavier
    document.addEventListener("keydown", handleKeyPress)
    
    // Test de sensibilité dans le menu
    document.addEventListener("mousemove", testSensitivity)
    
    // Volume slider
    volumeInput.addEventListener("input", () => {
        volumeValue.textContent = volumeInput.value
        updateMusicVolume()
    })
    
    // Prévenir le menu contextuel
    document.addEventListener("contextmenu", e => e.preventDefault())
}

// Gestion des touches
function handleKeyPress(e) {
    if (!gameState.isPlaying) return
    
    switch(e.code) {
        case "Escape":
        case "Tab":
            e.preventDefault()
            togglePause()
            break
        case "Space":
            e.preventDefault()
            if (gameState.isPaused) resumeGame()
            break
    }
}

// Mise à jour des valeurs des sliders
function updateSliderValue(type) {
    const input = document.getElementById(`${type}Input`)
    const display = document.getElementById(`${type}Value`)
    
    let value = input.value
    if (type === "sensitivity") {
        value = parseFloat(value).toFixed(1)
    }
    
    display.textContent = value
}

function updateSliderValues() {
    updateSliderValue("delay")
    updateSliderValue("size")
    updateSliderValue("speed")
    updateSliderValue("sensitivity")
    updateSliderValue("gameDuration")
}

// Preview des paramètres
function updatePreview() {
    const size = Number(sizeInput.value)
    const speed = Number(speedInput.value)
    
    previewTarget.style.width = size + "px"
    previewTarget.style.height = size + "px"
    
    // Animation de mouvement si vitesse > 0
    if (speed > 0) {
        previewTarget.style.animation = `previewMove ${Math.max(1, 3000/speed)}s linear infinite`
    } else {
        previewTarget.style.animation = "pulse 1s infinite alternate"
    }
    
    // Changer le type de cible selon la difficulté pour la preview
    const difficulty = Number(difficultySelect.value)
    const trapsEnabled = enableTrapsInput.checked
    previewTarget.className = "target"
    if (Math.random() < 0.3 && difficulty >= 2 && trapsEnabled) {
        previewTarget.classList.add("trap")
    } else if (Math.random() < 0.2 && difficulty >= 3) {
        previewTarget.classList.add("bonus")
    } else {
        previewTarget.classList.add("normal")
    }
}

// Test de sensibilité
let testCrosshair = null
function testSensitivity(e) {
    if (gameState.isPlaying) return
    
    if (!testCrosshair) {
        testCrosshair = document.createElement("div")
        testCrosshair.classList.add("crosshair")
        testCrosshair.style.opacity = "0.5"
        document.body.appendChild(testCrosshair)
    }
    
    const sensitivity = parseFloat(sensitivityInput.value)
    testCrosshair.style.left = (e.clientX * sensitivity) + "px"
    testCrosshair.style.top = (e.clientY * sensitivity) + "px"
}

function removeTestCrosshair() {
    if (testCrosshair) {
        document.body.removeChild(testCrosshair)
        testCrosshair = null
    }
}

// Application des paramètres de difficulté
function applyDifficulty(level) {
    const settings = defaultSettings[level]
    if (!settings) return
    
    delayInput.value = settings.delay
    sizeInput.value = settings.size
    speedInput.value = settings.speed
    sensitivityInput.value = settings.sensitivity
    
    updateSliderValues()
    updatePreview()
}

// Réinitialisation des paramètres
function resetSettings() {
    difficultySelect.value = "2"
    gameDurationInput.value = "60"
    musicUrlInput.value = ""
    applyDifficulty(2)
    updatePreview()
}

// Utilitaires
function getRandomPosition(max) {
    return Math.floor(Math.random() * max)
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

function getRandomColor() {
    const colors = ['#ff4757', '#ff6b6b', '#ee5a52', '#ff3838']
    return colors[Math.floor(Math.random() * colors.length)]
}

// Gestion de la musique YouTube
function parseYouTubeUrl(url) {
    if (!url) return null
    
    // Playlist
    const playlistMatch = url.match(/[?&]list=([^&]+)/)
    if (playlistMatch) {
        return `https://www.youtube.com/embed/videoseries?list=${playlistMatch[1]}&autoplay=1&controls=0&loop=1`
    }
    
    // Vidéo individuelle
    const videoMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/)
    if (videoMatch) {
        return `https://www.youtube.com/embed/${videoMatch[1]}?autoplay=1&controls=0&loop=1&playlist=${videoMatch[1]}`
    }
    
    return null
}

function playMusic(url) {
    stopMusic()
    
    const embedUrl = parseYouTubeUrl(url)
    if (!embedUrl) {
        musicStatus.textContent = "URL invalide"
        return
    }
    
    gameState.musicIframe = document.createElement("iframe")
    gameState.musicIframe.width = "0"
    gameState.musicIframe.height = "0"
    gameState.musicIframe.src = embedUrl
    gameState.musicIframe.allow = "autoplay"
    gameState.musicIframe.style.display = "none"
    
    document.body.appendChild(gameState.musicIframe)
    musicStatus.textContent = "Musique en cours"
}

function stopMusic() {
    if (gameState.musicIframe) {
        document.body.removeChild(gameState.musicIframe)
        gameState.musicIframe = null
    }
    musicStatus.textContent = "Aucune musique"
}

// Création du réticule
function initCrosshair() {
    gameState.crosshair = document.createElement("div")
    gameState.crosshair.classList.add("crosshair")
    document.body.appendChild(gameState.crosshair)
    
    document.addEventListener("mousemove", updateCrosshair)
}

function updateCrosshair(e) {
    if (!gameState.crosshair) return
    
    const sensitivity = parseFloat(sensitivityInput.value)
    gameState.crosshair.style.left = (e.clientX * sensitivity) + "px"
    gameState.crosshair.style.top = (e.clientY * sensitivity) + "px"
}

function removeCrosshair() {
    if (gameState.crosshair) {
        document.body.removeChild(gameState.crosshair)
        gameState.crosshair = null
        document.removeEventListener("mousemove", updateCrosshair)
    }
}

// Création des cibles
function createTarget() {
    return new Promise(resolve => {
        // Nettoyer les anciennes cibles
        gameState.targets.forEach(target => {
            if (game.contains(target.element)) {
                game.removeChild(target.element)
            }
        })
        gameState.targets = []
        
        const targetElement = document.createElement("div")
        const difficulty = Number(difficultySelect.value)
        
        // Types de cibles selon la difficulté
        let targetType = "normal"
        const rand = Math.random()
        const trapsEnabled = enableTrapsInput.checked
        
        if (rand < 0.15 * difficulty && trapsEnabled) {
            targetType = "trap"
        } else if (rand > 0.9 && difficulty >= 3) {
            targetType = "bonus"
        }
        
        targetElement.classList.add("target", targetType)
        
        // Taille et position
        const targetSize = Number(sizeInput.value)
        const maxX = game.clientWidth - targetSize
        const maxY = game.clientHeight - targetSize
        
        targetElement.style.width = targetSize + "px"
        targetElement.style.height = targetSize + "px"
        targetElement.style.left = getRandomPosition(maxX) + "px"
        targetElement.style.top = getRandomPosition(maxY) + "px"
        
        // Animation de mouvement
        const speed = Number(speedInput.value)
        if (speed > 0) {
            animateTarget(targetElement, speed)
        }
        
        game.appendChild(targetElement)
        
        const target = {
            element: targetElement,
            type: targetType,
            startTime: Date.now()
        }
        
        gameState.targets.push(target)
        gameState.stats.targetStartTime = Date.now()
        
        // Timeout pour disparition automatique
        const timeout = setTimeout(() => {
            if (game.contains(targetElement)) {
                game.removeChild(targetElement)
                resolve({ hit: false, type: targetType })
            }
        }, 2000 + (difficulty * 500))
        
        // Gestion du clic
        targetElement.addEventListener("click", (e) => {
            e.stopPropagation()
            clearTimeout(timeout)
            
            if (game.contains(targetElement)) {
                const reactionTime = Date.now() - gameState.stats.targetStartTime
                gameState.stats.reactionTimes.push(reactionTime)
                gameState.stats.totalShots++
                
                // Effet visuel
                createHitEffect(e.clientX, e.clientY)
                
                game.removeChild(targetElement)
                
                // Calcul du score
                let scoreChange = 0
                switch(targetType) {
                    case "normal":
                        scoreChange = 1
                        gameState.stats.hits++
                        break
                    case "trap":
                        scoreChange = -3
                        break
                    case "bonus":
                        scoreChange = 3
                        gameState.stats.hits++
                        break
                }
                
                gameState.score = Math.max(0, gameState.score + scoreChange)
                updateDisplay()
                
                resolve({ hit: true, type: targetType, reactionTime })
            }
        })
        
        // Gestion du clic dans le vide
        const gameClickHandler = (e) => {
            if (e.target === game) {
                gameState.stats.totalShots++
                gameState.score = Math.max(0, gameState.score - 2)
                updateDisplay()
                
                // Effet visuel pour le miss
                createMissEffect(e.clientX, e.clientY)
            }
        }
        
        game.addEventListener("click", gameClickHandler, { once: true })
        
        // Nettoyer l'event listener après timeout
        setTimeout(() => {
            game.removeEventListener("click", gameClickHandler)
        }, 2000)
    })
}

// Animation des cibles mobiles
function animateTarget(element, speed) {
    const startX = parseInt(element.style.left)
    const startY = parseInt(element.style.top)
    const angle = Math.random() * 2 * Math.PI
    const deltaX = Math.cos(angle) * speed / 10
    const deltaY = Math.sin(angle) * speed / 10
    
    let currentX = startX
    let currentY = startY
    let directionX = deltaX
    let directionY = deltaY
    
    const animate = () => {
        if (!game.contains(element)) return
        
        currentX += directionX
        currentY += directionY
        
        // Rebond sur les bords
        const maxX = game.clientWidth - parseInt(element.style.width)
        const maxY = game.clientHeight - parseInt(element.style.height)
        
        if (currentX <= 0 || currentX >= maxX) directionX = -directionX
        if (currentY <= 0 || currentY >= maxY) directionY = -directionY
        
        currentX = Math.max(0, Math.min(maxX, currentX))
        currentY = Math.max(0, Math.min(maxY, currentY))
        
        element.style.left = currentX + "px"
        element.style.top = currentY + "px"
        
        requestAnimationFrame(animate)
    }
    
    animate()
}

// Effet visuel de hit
function createHitEffect(x, y) {
    const effect = document.createElement("div")
    effect.classList.add("hit-effect")
    effect.style.left = x + "px"
    effect.style.top = y + "px"
    document.body.appendChild(effect)
    
    setTimeout(() => {
        if (document.body.contains(effect)) {
            document.body.removeChild(effect)
        }
    }, 500)
}

// Effet visuel de miss
function createMissEffect(x, y) {
    const effect = document.createElement("div")
    effect.classList.add("miss-effect")
    effect.style.left = x + "px"
    effect.style.top = y + "px"
    effect.textContent = "-2"
    document.body.appendChild(effect)
    
    setTimeout(() => {
        if (document.body.contains(effect)) {
            document.body.removeChild(effect)
        }
    }, 1000)
}

// Mise à jour de l'affichage
function updateDisplay() {
    scoreDisplay.textContent = gameState.score
    timerDisplay.textContent = gameState.gameTime
    
    // Statistiques en temps réel
    if (gameState.stats.totalShots > 0) {
        const accuracyPercent = Math.round((gameState.stats.hits / gameState.stats.totalShots) * 100)
        accuracy.textContent = accuracyPercent
        
        if (gameState.stats.reactionTimes.length > 0) {
            const avgTime = Math.round(
                gameState.stats.reactionTimes.reduce((a, b) => a + b, 0) / gameState.stats.reactionTimes.length
            )
            avgReaction.textContent = avgTime
        }
        
        gameStats.classList.remove("hidden")
    }
}

// Gestion de la pause
function togglePause() {
    if (gameState.isPaused) {
        resumeGame()
    } else {
        pauseGame()
    }
}

function pauseGame() {
    if (!gameState.isPlaying || gameState.isPaused) return
    
    gameState.isPaused = true
    clearInterval(gameState.gameTimer)
    clearTimeout(gameState.targetTimer)
    pauseMenu.classList.remove("hidden")
}

function resumeGame() {
    if (!gameState.isPaused) return
    
    gameState.isPaused = false
    pauseMenu.classList.add("hidden")
    
    // Reprendre le timer
    gameState.gameTimer = setInterval(() => {
        gameState.gameTime--
        updateDisplay()
        
        if (gameState.gameTime <= 0) {
            endGame()
        }
    }, 1000)
    
    // Reprendre la création de cibles
    continueGameLoop()
}

// Boucle principale du jeu
async function gameLoop() {
    while (gameState.gameTime > 0 && gameState.isPlaying && !gameState.isPaused) {
        await wait(Number(delayInput.value))
        if (gameState.isPlaying && !gameState.isPaused) {
            await createTarget()
        }
    }
}

async function continueGameLoop() {
    await wait(Number(delayInput.value))
    if (gameState.isPlaying && !gameState.isPaused) {
        await createTarget()
        continueGameLoop()
    }
}

// Démarrage du jeu
async function startGame() {
    // Supprimer le crosshair de test
    removeTestCrosshair()
    
    // Réinitialisation
    gameState.score = 0
    gameState.gameTime = Number(gameDurationInput.value)
    gameState.isPlaying = true
    gameState.isPaused = false
    gameState.stats = {
        totalShots: 0,
        hits: 0,
        reactionTimes: [],
        targetStartTime: 0
    }
    
    // Interface
    welcome.classList.add("hidden")
    gameContainer.classList.remove("hidden")
    gameStats.classList.add("hidden")
    
    // Configuration
    levelDisplay.textContent = difficultySelect.options[difficultySelect.selectedIndex].text
    updateDisplay()
    
    // Réticule et musique
    initCrosshair()
    if (musicUrlInput.value.trim()) {
        playMusic(musicUrlInput.value.trim())
    }
    
    // Timer principal
    gameState.gameTimer = setInterval(() => {
        gameState.gameTime--
        updateDisplay()
        
        if (gameState.gameTime <= 0) {
            endGame()
        }
    }, 1000)
    
    // Boucle de jeu
    try {
        await gameLoop()
    } catch (error) {
        console.error("Erreur dans la boucle de jeu:", error)
    }
}

// Fin du jeu
function endGame() {
    gameState.isPlaying = false
    gameState.isPaused = false
    
    // Nettoyage
    clearInterval(gameState.gameTimer)
    clearTimeout(gameState.targetTimer)
    removeCrosshair()
    stopMusic()
    
    // Nettoyage des cibles
    gameState.targets.forEach(target => {
        if (game.contains(target.element)) {
            game.removeChild(target.element)
        }
    })
    gameState.targets = []
    
    // Statistiques finales
    const accuracyPercent = gameState.stats.totalShots > 0 
        ? Math.round((gameState.stats.hits / gameState.stats.totalShots) * 100) 
        : 0
    
    const avgReactionTime = gameState.stats.reactionTimes.length > 0
        ? Math.round(gameState.stats.reactionTimes.reduce((a, b) => a + b, 0) / gameState.stats.reactionTimes.length)
        : 0
    
    // Meilleur score
    const currentBest = getBestScore()
    if (gameState.score > currentBest) {
        saveBestScore(gameState.score)
    }
    
    // Affichage des résultats
    finalScore.textContent = gameState.score
    finalAccuracy.textContent = accuracyPercent
    finalReaction.textContent = avgReactionTime
    bestScore.textContent = Math.max(gameState.score, currentBest)
    
    gameContainer.classList.add("hidden")
    gameOverScreen.classList.remove("hidden")
}

// Gestion des scores
function getBestScore() {
    return parseInt(localStorage.getItem("reflexGameBestScore") || "0")
}

function saveBestScore(score) {
    localStorage.setItem("reflexGameBestScore", score.toString())
}

function loadBestScore() {
    // Chargé automatiquement quand nécessaire
}

// Actions post-jeu
function playAgain() {
    gameOverScreen.classList.add("hidden")
    startGame()
}

function backToMenu() {
    gameOverScreen.classList.add("hidden")
    gameContainer.classList.add("hidden")
    welcome.classList.remove("hidden")
}

function quitGame() {
    gameState.isPlaying = false
    gameState.isPaused = false
    
    clearInterval(gameState.gameTimer)
    clearTimeout(gameState.targetTimer)
    removeCrosshair()
    stopMusic()
    
    pauseMenu.classList.add("hidden")
    gameContainer.classList.add("hidden")
    welcome.classList.remove("hidden")
}

// Initialisation au chargement
document.addEventListener("DOMContentLoaded", () => {
    init()
    updatePreview()
    
    // Mettre à jour la preview périodiquement pour montrer les différents types de cibles
    setInterval(() => {
        if (!gameState.isPlaying) {
            updatePreview()
        }
    }, 2000)
})