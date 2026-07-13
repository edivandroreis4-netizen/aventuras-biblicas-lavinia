(() => {
  'use strict';

  const STORAGE_KEY = 'aventuras-lavinia-v1';
  const screens = [...document.querySelectorAll('[data-screen]')];
  const bottomNav = document.getElementById('bottom-nav');
  const toast = document.getElementById('toast');
  const appShell = document.getElementById('app');
  const resetModal = document.getElementById('reset-modal');
  const cancelResetButton = document.getElementById('cancel-reset');
  const confirmResetButton = document.getElementById('confirm-reset');

  const defaultState = {
    stars: 0,
    completedNoah: false,
    rewards: {
      obedience: false,
      rainbow: false
    },
    settings: {
      speech: true,
      effects: true,
      reducedMotion: false,
      muted: false
    }
  };

  const storyScenes = [
    {
      title: 'Noé confiava em Deus',
      text: 'Noé era um homem bom e confiava em Deus. Ele procurava fazer o que era certo e cuidava de sua família.',
      image: './assets/story/noah-1.svg',
      alt: 'Noé em uma paisagem tranquila olhando para uma estrela luminosa',
      tip: 'Confiar em Deus também significa escolher fazer o bem.'
    },
    {
      title: 'Uma grande arca',
      text: 'Deus pediu que Noé construísse uma grande arca. Noé ouviu com atenção e começou o trabalho com cuidado.',
      image: './assets/story/noah-2.svg',
      alt: 'Uma grande arca de madeira sendo construída',
      tip: 'A arca precisava ser grande para proteger a família e os animais.'
    },
    {
      title: 'Os animais chegaram',
      text: 'Os animais chegaram de dois em dois. Elefantes, leões, coelhos e muitos outros entraram na arca.',
      image: './assets/story/noah-3.svg',
      alt: 'Pares de animais caminhando em direção à arca',
      tip: 'Você consegue encontrar os pares de animais na imagem?'
    },
    {
      title: 'Todos ficaram protegidos',
      text: 'Começou a chover. Noé, sua família e os animais ficaram protegidos dentro da arca.',
      image: './assets/story/noah-4.svg',
      alt: 'A arca flutuando segura durante uma chuva suave',
      tip: 'Mesmo durante a chuva, todos estavam seguros na arca.'
    },
    {
      title: 'O arco-íris da promessa',
      text: 'Depois da chuva, um lindo arco-íris apareceu no céu. Ele lembrava o cuidado e a promessa de Deus.',
      image: './assets/story/noah-5.svg',
      alt: 'Um arco-íris brilhante sobre a arca e uma paisagem verde',
      tip: 'O arco-íris nos lembra esperança, cuidado e confiança.'
    }
  ];

  const quizQuestions = [
    {
      text: 'Quem construiu a arca?',
      options: [
        { label: 'Noé', emoji: '👴', correct: true },
        { label: 'Davi', emoji: '🛡️', correct: false },
        { label: 'Jonas', emoji: '🐋', correct: false }
      ]
    },
    {
      text: 'Como os animais chegaram à arca?',
      options: [
        { label: 'De dois em dois', emoji: '🐘🐘', correct: true },
        { label: 'Sozinhos', emoji: '🐇', correct: false },
        { label: 'Em um barco pequeno', emoji: '⛵', correct: false }
      ]
    },
    {
      text: 'O que apareceu no céu depois da chuva?',
      options: [
        { label: 'Arco-íris', emoji: '🌈', correct: true },
        { label: 'Uma pipa', emoji: '🪁', correct: false },
        { label: 'Um balão', emoji: '🎈', correct: false }
      ]
    }
  ];

  const animalData = [
    { id: 'elephant-1', type: 'elephant', emoji: '🐘', label: 'Elefante' },
    { id: 'lion-1', type: 'lion', emoji: '🦁', label: 'Leão' },
    { id: 'rabbit-1', type: 'rabbit', emoji: '🐇', label: 'Coelho' },
    { id: 'lion-2', type: 'lion', emoji: '🦁', label: 'Leão' },
    { id: 'elephant-2', type: 'elephant', emoji: '🐘', label: 'Elefante' },
    { id: 'rabbit-2', type: 'rabbit', emoji: '🐇', label: 'Coelho' }
  ];

  const gameTasks = [
    { type: 'elephant', plural: 'elefantes', phrase: 'Lavínia, encontre os dois elefantes.' },
    { type: 'lion', plural: 'leões', phrase: 'Muito bem! Agora encontre os dois leões.' },
    { type: 'rabbit', plural: 'coelhos', phrase: 'Ótimo! Agora encontre os dois coelhos.' }
  ];

  let state = loadState();
  let currentRoute = 'splash';
  let storyIndex = 0;
  let quizIndex = 0;
  let quizAnswered = false;
  let sessionQuizScore = 0;
  let gameTaskIndex = 0;
  let boardedAnimals = new Set();
  let parentsUnlocked = false;
  let toastTimer = null;
  let gameCompletionTimer = null;
  let lastFocusedBeforeModal = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return {
        ...defaultState,
        ...saved,
        rewards: { ...defaultState.rewards, ...(saved?.rewards || {}) },
        settings: { ...defaultState.settings, ...(saved?.settings || {}) }
      };
    } catch {
      return typeof structuredClone === 'function' ? structuredClone(defaultState) : JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updatePersistentUI();
  }

  function showToast(message, duration = 2600) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, duration);
  }

  function routeTo(route, { focus = true } = {}) {
    cancelSpeech();
    if (route !== 'game' && gameCompletionTimer) {
      window.clearTimeout(gameCompletionTimer);
      gameCompletionTimer = null;
    }
    currentRoute = route;

    screens.forEach((screen) => {
      const active = screen.dataset.screen === route;
      screen.hidden = !active;
      screen.classList.toggle('is-active', active);
    });

    const showMainNav = ['home', 'album', 'parents'].includes(route);
    bottomNav.hidden = !showMainNav;
    document.querySelectorAll('[data-nav]').forEach((button) => {
      const active = button.dataset.nav === route;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-current', active ? 'page' : 'false');
    });

    if (route === 'album') renderAlbum();
    if (route === 'parents') renderParents();
    if (route === 'reward') speak('Parabéns, Lavínia! Você completou a aventura da Arca de Noé e ganhou a Medalha da Obediência.');

    scrollToTopImmediately();

    if (focus) {
      window.setTimeout(() => focusFirstInActiveScreen(), 140);
    }
  }

  function scrollToTopImmediately() {
    const root = document.documentElement;
    const body = document.body;
    const previousRootBehavior = root.style.scrollBehavior;
    const previousBodyBehavior = body.style.scrollBehavior;

    root.style.scrollBehavior = 'auto';
    body.style.scrollBehavior = 'auto';

    const applyScroll = () => {
      root.scrollTop = 0;
      body.scrollTop = 0;
      window.scrollTo(0, 0);
    };

    applyScroll();
    window.requestAnimationFrame(applyScroll);
    window.setTimeout(applyScroll, 80);
    window.setTimeout(() => {
      applyScroll();
      root.style.scrollBehavior = previousRootBehavior;
      body.style.scrollBehavior = previousBodyBehavior;
    }, 180);
  }

  function focusHeading(id) {
    const heading = document.getElementById(id);
    if (!heading) return;
    heading.setAttribute('tabindex', '-1');
    window.setTimeout(() => heading.focus({ preventScroll: true }), 120);
  }

  function focusFirstInActiveScreen() {
    const screen = document.querySelector(`[data-screen="${currentRoute}"]`);
    if (!screen) return;
    const focusable = getFocusableElements(screen)[0];
    focusable?.focus({ preventScroll: true });
  }

  function getFocusableElements(container = document) {
    return [...container.querySelectorAll('button:not([disabled]), [tabindex="0"], input:not([disabled])')]
      .filter((element) => !element.hidden && element.offsetParent !== null && getComputedStyle(element).visibility !== 'hidden');
  }

  function updatePersistentUI() {
    document.getElementById('header-star-count').textContent = state.stars;
    document.getElementById('album-star-count').textContent = state.stars;

    const muted = state.settings.muted;
    const soundButton = document.getElementById('sound-toggle');
    document.getElementById('sound-icon').textContent = muted ? '🔇' : '🔊';
    soundButton.setAttribute('aria-pressed', String(muted));
    soundButton.setAttribute('aria-label', muted ? 'Ativar narração e sons' : 'Desativar narração e sons');

    document.body.classList.toggle('reduce-motion', state.settings.reducedMotion);
  }

  function speak(text, { force = false } = {}) {
    if (!('speechSynthesis' in window)) {
      if (force) showToast('A narração não está disponível neste navegador.');
      return;
    }
    if (!force && (state.settings.muted || !state.settings.speech)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.9;
    utterance.pitch = 1.08;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((voice) => voice.lang?.toLowerCase() === 'pt-br')
      || voices.find((voice) => voice.lang?.toLowerCase().startsWith('pt'));
    if (preferred) utterance.voice = preferred;

    window.speechSynthesis.speak(utterance);
  }

  function cancelSpeech() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  function playEffect(type = 'success') {
    if (state.settings.muted || !state.settings.effects) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    try {
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.connect(gain);
      gain.connect(context.destination);

      const now = context.currentTime;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(type === 'success' ? 520 : 280, now);
      if (type === 'success') oscillator.frequency.exponentialRampToValueAtTime(820, now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      oscillator.start(now);
      oscillator.stop(now + 0.32);
      oscillator.addEventListener('ended', () => context.close());
    } catch {
      // O jogo continua normalmente mesmo se o navegador bloquear áudio programático.
    }
  }

  function startStory() {
    storyIndex = 0;
    renderStory();
    routeTo('story');
    window.setTimeout(() => narrateCurrentScene(), 260);
  }

  function renderStory() {
    const scene = storyScenes[storyIndex];
    document.getElementById('story-image').src = scene.image;
    document.getElementById('story-image').alt = scene.alt;
    document.getElementById('story-scene-label').textContent = `Cena ${storyIndex + 1}`;
    document.getElementById('story-title').textContent = scene.title;
    document.getElementById('story-text').textContent = scene.text;
    document.getElementById('lumi-tip-text').textContent = scene.tip;
    document.getElementById('story-progress-text').textContent = `Cena ${storyIndex + 1} de ${storyScenes.length}`;
    document.getElementById('story-progress-bar').style.width = `${((storyIndex + 1) / storyScenes.length) * 100}%`;
    document.getElementById('story-previous').disabled = storyIndex === 0;
    document.getElementById('story-next').innerHTML = storyIndex === storyScenes.length - 1
      ? 'Responder perguntas <span aria-hidden="true">→</span>'
      : 'Próxima <span aria-hidden="true">→</span>';
  }

  function narrateCurrentScene(force = false) {
    const scene = storyScenes[storyIndex];
    speak(`${scene.title}. ${scene.text}`, { force });
  }

  function nextStoryScene() {
    if (storyIndex < storyScenes.length - 1) {
      storyIndex += 1;
      renderStory();
      scrollToTopImmediately();
      focusHeading('story-title');
      narrateCurrentScene();
      return;
    }
    startQuiz();
  }

  function previousStoryScene() {
    if (storyIndex === 0) return;
    storyIndex -= 1;
    renderStory();
    scrollToTopImmediately();
    focusHeading('story-title');
    narrateCurrentScene();
  }

  function startQuiz() {
    quizIndex = 0;
    quizAnswered = false;
    sessionQuizScore = 0;
    renderQuiz();
    routeTo('quiz');
    window.setTimeout(() => speak(`Lavínia, ${quizQuestions[0].text}`), 260);
  }

  function renderQuiz() {
    quizAnswered = false;
    const question = quizQuestions[quizIndex];
    const optionsContainer = document.getElementById('quiz-options');
    const feedback = document.getElementById('quiz-feedback');
    const nextButton = document.getElementById('quiz-next');

    document.getElementById('quiz-title').textContent = question.text;
    document.getElementById('quiz-progress-text').textContent = `Pergunta ${quizIndex + 1} de ${quizQuestions.length}`;
    document.getElementById('quiz-progress-bar').style.width = `${((quizIndex + 1) / quizQuestions.length) * 100}%`;
    feedback.hidden = true;
    feedback.className = 'feedback-box';
    nextButton.hidden = true;
    nextButton.textContent = quizIndex === quizQuestions.length - 1 ? 'Ir para o minijogo' : 'Próxima pergunta';

    optionsContainer.innerHTML = '';
    question.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'answer-button focusable';
      button.dataset.optionIndex = String(index);
      button.innerHTML = `<span class="answer-emoji" aria-hidden="true">${option.emoji}</span><span>${option.label}</span>`;
      button.setAttribute('aria-label', option.label);
      button.addEventListener('click', () => answerQuiz(index, button));
      optionsContainer.appendChild(button);
    });
  }

  function answerQuiz(optionIndex, button) {
    if (quizAnswered) return;
    const question = quizQuestions[quizIndex];
    const option = question.options[optionIndex];
    const feedback = document.getElementById('quiz-feedback');

    feedback.hidden = false;
    if (!option.correct) {
      button.classList.add('is-wrong');
      feedback.className = 'feedback-box is-gentle';
      feedback.textContent = 'Quase, Lavínia! Observe as opções e tente mais uma vez.';
      playEffect('gentle');
      speak('Quase, Lavínia. Tente mais uma vez.');
      return;
    }

    quizAnswered = true;
    sessionQuizScore += 1;
    button.classList.add('is-correct');
    document.querySelectorAll('#quiz-options .answer-button').forEach((item) => { item.disabled = true; });
    feedback.className = 'feedback-box is-success';
    feedback.textContent = 'Muito bem, Lavínia! Você encontrou a resposta.';
    playEffect('success');
    speak('Muito bem, Lavínia! Você encontrou a resposta.');

    const nextButton = document.getElementById('quiz-next');
    nextButton.hidden = false;
    nextButton.focus();
  }

  function nextQuizQuestion() {
    if (!quizAnswered) return;
    if (quizIndex < quizQuestions.length - 1) {
      quizIndex += 1;
      renderQuiz();
      scrollToTopImmediately();
      focusHeading('quiz-title');
      speak(`Lavínia, ${quizQuestions[quizIndex].text}`);
      return;
    }
    startGame();
  }

  function startGame() {
    if (gameCompletionTimer) {
      window.clearTimeout(gameCompletionTimer);
      gameCompletionTimer = null;
    }
    gameTaskIndex = 0;
    boardedAnimals = new Set();
    renderGame();
    routeTo('game');
    window.setTimeout(() => speak(gameTasks[0].phrase), 260);
  }

  function renderGame() {
    const grid = document.getElementById('animal-grid');
    const passengers = document.getElementById('ark-passengers');
    grid.innerHTML = '';
    passengers.innerHTML = '<span class="empty-state">Os animais aparecerão aqui.</span>';

    animalData.forEach((animal) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'animal-button focusable';
      button.dataset.animalId = animal.id;
      button.dataset.animalType = animal.type;
      button.innerHTML = `<span aria-hidden="true">${animal.emoji}</span><small>${animal.label}</small>`;
      button.setAttribute('aria-label', animal.label);
      button.addEventListener('click', () => chooseAnimal(animal, button));
      grid.appendChild(button);
    });

    updateGameUI();
  }

  function chooseAnimal(animal, button) {
    if (boardedAnimals.has(animal.id)) return;
    const task = gameTasks[gameTaskIndex];
    const feedback = document.getElementById('game-feedback');
    feedback.hidden = false;

    if (animal.type !== task.type) {
      feedback.className = 'feedback-box is-gentle';
      feedback.textContent = `Esse é o ${animal.label.toLowerCase()}. Vamos procurar os ${task.plural}.`;
      playEffect('gentle');
      speak(`Esse é o ${animal.label}. Vamos procurar os ${task.plural}.`);
      return;
    }

    boardedAnimals.add(animal.id);
    button.classList.add('is-boarded');
    button.disabled = true;
    playEffect('success');
    updateGameUI();

    const selectedOfType = animalData.filter((item) => item.type === task.type && boardedAnimals.has(item.id)).length;
    if (selectedOfType < 2) {
      feedback.className = 'feedback-box is-success';
      feedback.textContent = `Você encontrou um ${animal.label.toLowerCase()}! Falta mais um.`;
      speak(`Você encontrou um ${animal.label}. Falta mais um.`);
      focusNextAnimalOfType(task.type);
      return;
    }

    feedback.className = 'feedback-box is-success';
    feedback.textContent = `Muito bem! Os dois ${task.plural} entraram na arca.`;
    speak(`Muito bem! Os dois ${task.plural} entraram na arca.`);

    if (gameTaskIndex < gameTasks.length - 1) {
      gameTaskIndex += 1;
      updateGameUI();
      window.setTimeout(() => {
        speak(gameTasks[gameTaskIndex].phrase);
        focusFirstAvailableAnimal();
      }, 650);
      return;
    }

    document.querySelectorAll('#animal-grid .animal-button').forEach((item) => { item.disabled = true; });
    document.getElementById('game-instruction').textContent = 'Todos os animais entraram na arca!';
    feedback.className = 'feedback-box is-success';
    feedback.textContent = 'Muito bem, Lavínia! Todos os animais estão seguros. Vamos comemorar sua conquista!';
    speak('Muito bem, Lavínia! Todos os animais entraram na arca. Vamos comemorar sua conquista!');

    gameCompletionTimer = window.setTimeout(() => {
      gameCompletionTimer = null;
      completeAdventure();
    }, 3000);
  }

  function updateGameUI() {
    const task = gameTasks[Math.min(gameTaskIndex, gameTasks.length - 1)];
    document.getElementById('game-instruction').textContent = task.phrase;
    document.getElementById('game-progress-text').textContent = `${boardedAnimals.size} de ${animalData.length} animais`;
    document.getElementById('game-progress-bar').style.width = `${(boardedAnimals.size / animalData.length) * 100}%`;

    const passengers = document.getElementById('ark-passengers');
    if (boardedAnimals.size === 0) {
      passengers.innerHTML = '<span class="empty-state">Os animais aparecerão aqui.</span>';
    } else {
      passengers.innerHTML = animalData
        .filter((animal) => boardedAnimals.has(animal.id))
        .map((animal) => `<span role="img" aria-label="${animal.label}">${animal.emoji}</span>`)
        .join('');
    }
  }

  function focusNextAnimalOfType(type) {
    const button = [...document.querySelectorAll('#animal-grid .animal-button')]
      .find((item) => !item.disabled && item.dataset.animalType === type);
    button?.focus();
  }

  function focusFirstAvailableAnimal() {
    document.querySelector('#animal-grid .animal-button:not(:disabled)')?.focus();
  }

  function completeAdventure() {
    if (!state.completedNoah) {
      state.stars += sessionQuizScore + 1;
      state.completedNoah = true;
      state.rewards.obedience = true;
      state.rewards.rainbow = true;
      saveState();
      playEffect('success');
    } else {
      showToast('A aventura foi concluída novamente. Suas recompensas já estão no álbum.');
    }
    routeTo('reward');
  }

  function renderAlbum() {
    const obedienceCard = document.getElementById('obedience-medal-card');
    const rainbowCard = document.getElementById('rainbow-sticker-card');

    obedienceCard.classList.toggle('is-unlocked', state.rewards.obedience);
    obedienceCard.classList.toggle('album-item--locked', !state.rewards.obedience);
    document.getElementById('obedience-status').textContent = state.rewards.obedience ? 'Conquistada' : 'Bloqueada';

    rainbowCard.classList.toggle('is-unlocked', state.rewards.rainbow);
    rainbowCard.classList.toggle('album-item--locked', !state.rewards.rainbow);
    document.getElementById('rainbow-status').textContent = state.rewards.rainbow ? 'Conquistado' : 'Bloqueado';
  }

  function renderParents() {
    if (parentsUnlocked) {
      showParentSettings();
    } else {
      document.getElementById('parents-gate').hidden = false;
      document.getElementById('parents-settings').hidden = true;
      createMathGate();
    }
  }

  function createMathGate() {
    const a = randomInt(5, 9);
    const b = randomInt(3, 8);
    const answer = a + b;
    const candidateSet = new Set([answer, answer - randomInt(1, 3), answer + randomInt(1, 3)]);
    while (candidateSet.size < 3) candidateSet.add(answer + randomInt(-4, 4));
    const options = shuffle([...candidateSet]);

    document.getElementById('math-question').textContent = `Quanto é ${a} + ${b}?`;
    const container = document.getElementById('math-options');
    const feedback = document.getElementById('math-feedback');
    feedback.hidden = true;
    container.innerHTML = '';

    options.forEach((value) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'math-button focusable';
      button.textContent = value;
      button.addEventListener('click', () => {
        feedback.hidden = false;
        if (value === answer) {
          parentsUnlocked = true;
          feedback.className = 'feedback-box is-success';
          feedback.textContent = 'Resposta correta. Acesso liberado.';
          playEffect('success');
          window.setTimeout(showParentSettings, 350);
        } else {
          feedback.className = 'feedback-box is-gentle';
          feedback.textContent = 'Resposta incorreta. Tente novamente.';
          playEffect('gentle');
        }
      });
      container.appendChild(button);
    });
  }

  function showParentSettings() {
    document.getElementById('parents-gate').hidden = true;
    document.getElementById('parents-settings').hidden = false;
    document.getElementById('setting-speech').checked = state.settings.speech;
    document.getElementById('setting-effects').checked = state.settings.effects;
    document.getElementById('setting-reduced-motion').checked = state.settings.reducedMotion;
    window.setTimeout(() => document.getElementById('setting-speech').closest('.setting-row')?.focus(), 50);
  }

  function updateSetting(name, value) {
    state.settings[name] = value;
    saveState();
    showToast('Configuração salva.');
  }

  function openResetModal() {
    lastFocusedBeforeModal = document.activeElement;
    resetModal.hidden = false;
    document.body.classList.add('modal-open');
    appShell.inert = true;
    appShell.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => cancelResetButton.focus({ preventScroll: true }), 40);
  }

  function closeResetModal({ restoreFocus = true } = {}) {
    resetModal.hidden = true;
    document.body.classList.remove('modal-open');
    appShell.inert = false;
    appShell.removeAttribute('aria-hidden');
    if (restoreFocus && lastFocusedBeforeModal instanceof HTMLElement) {
      lastFocusedBeforeModal.focus({ preventScroll: true });
    }
    lastFocusedBeforeModal = null;
  }

  function resetProgress() {
    const preservedSettings = { ...state.settings };
    state = {
      ...JSON.parse(JSON.stringify(defaultState)),
      settings: preservedSettings
    };
    saveState();
    renderAlbum();
    closeResetModal();
    showToast('O progresso foi reiniciado.');
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(array) {
    return array
      .map((value) => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }

  function handleRemoteNavigation(event) {
    const modalIsOpen = !resetModal.hidden;

    if (modalIsOpen && event.key === 'Tab') {
      const modalButtons = getFocusableElements(resetModal);
      if (modalButtons.length === 0) return;
      const currentIndex = modalButtons.indexOf(document.activeElement);
      const nextIndex = event.shiftKey
        ? (currentIndex <= 0 ? modalButtons.length - 1 : currentIndex - 1)
        : (currentIndex === modalButtons.length - 1 ? 0 : currentIndex + 1);
      event.preventDefault();
      modalButtons[nextIndex].focus({ preventScroll: true });
      return;
    }

    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      if (event.key === 'Escape' || event.key === 'Backspace' || event.key === 'BrowserBack') {
        if (modalIsOpen) {
          event.preventDefault();
          closeResetModal();
          return;
        }
        if (['story', 'quiz', 'game', 'reward', 'album', 'parents'].includes(currentRoute)) {
          event.preventDefault();
          routeTo('home');
        }
      }
      if (event.key === 'Enter' && document.activeElement?.classList.contains('setting-row')) {
        event.preventDefault();
        const input = document.activeElement.querySelector('input[type="checkbox"]');
        if (input) {
          input.checked = !input.checked;
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      return;
    }

    const active = document.activeElement;
    const candidates = getFocusableElements(modalIsOpen ? resetModal : document);
    if (!active || !candidates.includes(active)) {
      candidates[0]?.focus();
      return;
    }

    const currentRect = active.getBoundingClientRect();
    const currentCenter = {
      x: currentRect.left + currentRect.width / 2,
      y: currentRect.top + currentRect.height / 2
    };

    const direction = event.key.replace('Arrow', '').toLowerCase();
    let best = null;
    let bestScore = Number.POSITIVE_INFINITY;

    candidates.forEach((candidate) => {
      if (candidate === active) return;
      const rect = candidate.getBoundingClientRect();
      const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      const dx = center.x - currentCenter.x;
      const dy = center.y - currentCenter.y;

      const valid = {
        left: dx < -8,
        right: dx > 8,
        up: dy < -8,
        down: dy > 8
      }[direction];
      if (!valid) return;

      const primary = direction === 'left' || direction === 'right' ? Math.abs(dx) : Math.abs(dy);
      const secondary = direction === 'left' || direction === 'right' ? Math.abs(dy) : Math.abs(dx);
      const angularPenalty = secondary > primary * 2.3 ? 10000 : 0;
      const score = primary + secondary * 1.8 + angularPenalty;

      if (score < bestScore) {
        best = candidate;
        bestScore = score;
      }
    });

    if (best) {
      event.preventDefault();
      best.focus({ preventScroll: true });
      best.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: state.settings.reducedMotion ? 'auto' : 'smooth' });
    }
  }

  document.addEventListener('click', (event) => {
    const routeButton = event.target.closest('[data-route]');
    if (routeButton) routeTo(routeButton.dataset.route);
  });

  document.addEventListener('keydown', handleRemoteNavigation);

  document.getElementById('start-app').addEventListener('click', () => {
    routeTo('home');
    speak('Olá, Lavínia! Vamos conhecer uma história da Bíblia?');
  });
  document.getElementById('begin-story').addEventListener('click', startStory);
  document.getElementById('story-next').addEventListener('click', nextStoryScene);
  document.getElementById('story-previous').addEventListener('click', previousStoryScene);
  document.getElementById('story-speak').addEventListener('click', () => narrateCurrentScene(true));
  document.getElementById('quiz-next').addEventListener('click', nextQuizQuestion);
  document.getElementById('sound-toggle').addEventListener('click', () => {
    state.settings.muted = !state.settings.muted;
    if (state.settings.muted) cancelSpeech();
    saveState();
    showToast(state.settings.muted ? 'Som desativado.' : 'Som ativado.');
  });
  document.getElementById('setting-speech').addEventListener('change', (event) => updateSetting('speech', event.target.checked));
  document.getElementById('setting-effects').addEventListener('change', (event) => updateSetting('effects', event.target.checked));
  document.getElementById('setting-reduced-motion').addEventListener('change', (event) => updateSetting('reducedMotion', event.target.checked));
  document.getElementById('replay-intro').addEventListener('click', () => speak('Olá, Lavínia! Vamos conhecer uma história da Bíblia?', { force: true }));
  document.getElementById('reset-progress').addEventListener('click', openResetModal);
  cancelResetButton.addEventListener('click', () => closeResetModal());
  confirmResetButton.addEventListener('click', resetProgress);
  resetModal.addEventListener('click', (event) => {
    if (event.target === resetModal) closeResetModal();
  });

  updatePersistentUI();
  renderAlbum();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {
        // O aplicativo continua funcionando online mesmo se o service worker for bloqueado.
      });
    });
  }
})();
