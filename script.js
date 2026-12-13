(() => {
  'use strict';

  /**
   * QUIZORA — Interactive Quiz Application
   * Clean state-driven quiz engine with drift-free performance.now() timing,
   * strict answer locking, accessible announcements, and full restart isolation.
   */

  const QUESTION_DURATION_MS = 20_000;
  const TIMER_TICK_MS = 100;
  const AUTO_ADVANCE_DELAY_MS = 1_400;
  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  /** @type {ReadonlyArray<{category: string, question: string, options: string[], correctIndex: number, explanation: string}>} */
  const QUESTIONS = Object.freeze([
    {
      category: 'General Knowledge',
      question: 'Which ancient civilization carved the rock-cut city of Petra in present-day Jordan?',
      options: ['The Nabataeans', 'The Phoenicians', 'The Assyrians', 'The Hittites'],
      correctIndex: 0,
      explanation: 'Petra served as the thriving caravan capital of the Nabataean Kingdom starting around the 4th century BCE.'
    },
    {
      category: 'Science',
      question: 'Which planet in our solar system rotates on its side with an axial tilt of roughly 98 degrees?',
      options: ['Neptune', 'Uranus', 'Saturn', 'Venus'],
      correctIndex: 1,
      explanation: 'Uranus has an extreme ~98° axial tilt, causing its poles to experience decades of continuous sunlight or darkness.'
    },
    {
      category: 'Technology',
      question: 'What does the HTTP status code 429 indicate when returned by a web server?',
      options: [
        'Unauthorized access token',
        'Too many requests sent in a given time',
        'Payload size exceeds server limit',
        'Requested resource has permanently moved'
      ],
      correctIndex: 1,
      explanation: 'HTTP 429 Too Many Requests signals rate limiting when a client exceeds allowed request quotas.'
    },
    {
      category: 'Logical Reasoning',
      question: 'In a sequence where each term is doubled and increased by 1 (2, 5, 11, 23, ...), what is the 6th term?',
      options: ['47', '95', '93', '191'],
      correctIndex: 1,
      explanation: 'The 5th term is 23 × 2 + 1 = 47, so the 6th term is 47 × 2 + 1 = 95.'
    },
    {
      category: 'General Knowledge',
      question: 'Which river flows through or borders the greatest number of sovereign countries in the world?',
      options: ['The Nile', 'The Amazon', 'The Danube', 'The Mekong'],
      correctIndex: 2,
      explanation: 'The Danube passes through or borders 10 European countries—more than any other river on Earth.'
    },
    {
      category: 'Science',
      question: 'Why do observers see lightning almost instantly before hearing the accompanying thunder?',
      options: [
        'Sound waves cannot travel downward from storm clouds',
        'Light travels nearly a million times faster than sound in air',
        'Thunder forms several seconds after the electrical discharge finishes',
        'Atmospheric humidity blocks sound waves at high altitude'
      ],
      correctIndex: 1,
      explanation: 'Light travels at ~300,000 km/s while sound travels through air at ~343 m/s, creating roughly a 3-second delay per kilometer.'
    },
    {
      category: 'Technology',
      question: 'In Git version control, how does `git fetch` differ from `git pull`?',
      options: [
        '`git fetch` downloads remote updates without merging them into your active branch',
        '`git fetch` deletes untracked local files before syncing',
        '`git pull` only inspects commit hashes without transferring file data',
        '`git pull` pushes local commits to the remote repository first'
      ],
      correctIndex: 0,
      explanation: '`git fetch` updates remote-tracking refs safely so you can inspect changes before merging, whereas `git pull` fetches and integrates immediately.'
    },
    {
      category: 'Logical Reasoning',
      question: 'All A are B, and no B are C. Which conclusion must always be true?',
      options: ['Some C are A', 'No A are C', 'All B are A', 'Some B are C'],
      correctIndex: 1,
      explanation: 'Because every A lies inside B and B is completely disjoint from C, no A can belong to C.'
    },
    {
      category: 'General Knowledge',
      question: 'Which city opened the world’s first underground passenger railway in 1863?',
      options: ['Paris', 'New York City', 'London', 'Berlin'],
      correctIndex: 2,
      explanation: 'London’s Metropolitan Railway opened in January 1863 between Paddington and Farringdon, becoming the first underground metro.'
    },
    {
      category: 'Science',
      question: 'Which chemical element is a liquid at standard room temperature (25 °C) and normal atmospheric pressure?',
      options: ['Gallium', 'Bromine', 'Cesium', 'Phosphorus'],
      correctIndex: 1,
      explanation: 'Bromine melts at -7.2 °C and boils at 58.8 °C, making it liquid at 25 °C (unlike Gallium at 29.8 °C or Cesium at 28.5 °C).'
    },
    {
      category: 'Technology',
      question: 'Which data structure enforces Last-In, First-Out (LIFO) ordering when adding and removing items?',
      options: ['Queue', 'Stack', 'Hash Table', 'Binary Heap'],
      correctIndex: 1,
      explanation: 'A stack pushes and pops elements from the same end, making the most recently added item the first removed.'
    },
    {
      category: 'Logical Reasoning',
      question: 'Five runners—Maya, Leo, Tariq, Nina, and Owen—finish with no ties. Maya beats Leo. Tariq finishes behind Owen but ahead of Maya. Nina finishes last. Who finishes first?',
      options: ['Maya', 'Tariq', 'Owen', 'Leo'],
      correctIndex: 2,
      explanation: 'The unique finishing order from first to last is Owen, Tariq, Maya, Leo, Nina—putting Owen in first place.'
    }
  ]);

  /* Cached DOM References */
  const dom = {
    welcomeScreen: document.getElementById('welcome-screen'),
    quizScreen: document.getElementById('quiz-screen'),
    resultsScreen: document.getElementById('results-screen'),

    startQuizBtn: document.getElementById('start-quiz-btn'),
    lockAnswerBtn: document.getElementById('lock-answer-btn'),
    nextQuestionBtn: document.getElementById('next-question-btn'),
    restartQuizBtn: document.getElementById('restart-quiz-btn'),
    backWelcomeBtn: document.getElementById('back-welcome-btn'),

    questionCounter: document.getElementById('question-counter'),
    questionCategory: document.getElementById('question-category'),
    liveScore: document.getElementById('live-score'),
    timerBadge: document.getElementById('timer-badge'),
    timerDisplay: document.getElementById('timer-display'),
    quizProgress: document.getElementById('quiz-progress'),

    questionHeading: document.getElementById('question-heading'),
    optionsGroup: document.getElementById('options-group'),
    selectionHint: document.getElementById('selection-hint'),

    feedbackBanner: document.getElementById('feedback-banner'),
    feedbackIcon: document.getElementById('feedback-icon'),
    feedbackStatus: document.getElementById('feedback-status'),
    feedbackExplanation: document.getElementById('feedback-explanation'),

    resultsRing: document.getElementById('results-ring'),
    resultsRingPercent: document.getElementById('results-ring-percent'),
    resultsTierBadge: document.getElementById('results-tier-badge'),
    resultsHeading: document.getElementById('results-heading'),
    resultsMessage: document.getElementById('results-message'),
    metricScore: document.getElementById('metric-score'),
    metricCorrect: document.getElementById('metric-correct'),
    metricMissed: document.getElementById('metric-missed'),
    metricPercentage: document.getElementById('metric-percentage'),
    reviewList: document.getElementById('review-list'),

    liveAnnouncer: document.getElementById('live-announcer')
  };

  /* Encapsulated Mutable Session State */
  const state = {
    screen: 'welcome', // 'welcome' | 'quiz' | 'results'
    currentIndex: 0,
    score: 0,
    selectedIndex: null,
    isLocked: false,
    responses: [],
    timerId: null,
    autoAdvanceId: null,
    questionDeadline: 0,
    lastDisplayedSeconds: null
  };

  /* ==================== SCREEN & ANNOUNCEMENT HELPERS ==================== */

  function announce(message) {
    if (!dom.liveAnnouncer) return;
    dom.liveAnnouncer.textContent = '';
    // Defer assignment by one microtask/frame so repeated announcements still trigger AT
    requestAnimationFrame(() => {
      dom.liveAnnouncer.textContent = message;
    });
  }

  function setActiveScreen(screenName) {
    state.screen = screenName;
    dom.welcomeScreen.hidden = screenName !== 'welcome';
    dom.quizScreen.hidden = screenName !== 'quiz';
    dom.resultsScreen.hidden = screenName !== 'results';
  }

  function clearAutoAdvance() {
    if (state.autoAdvanceId !== null) {
      clearTimeout(state.autoAdvanceId);
      state.autoAdvanceId = null;
    }
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function resetQuizState() {
    stopTimer();
    clearAutoAdvance();
    state.currentIndex = 0;
    state.score = 0;
    state.selectedIndex = null;
    state.isLocked = false;
    state.responses = [];
    state.questionDeadline = 0;
    state.lastDisplayedSeconds = null;
  }

  /* ==================== DRIFT-FREE COUNTDOWN TIMER ==================== */

  function renderTimerSeconds(seconds, urgency) {
    if (state.lastDisplayedSeconds !== seconds) {
      state.lastDisplayedSeconds = seconds;
      dom.timerDisplay.textContent = `${seconds}s`;
    }
    if (dom.timerBadge.dataset.urgency !== urgency) {
      dom.timerBadge.dataset.urgency = urgency;
    }
  }

  function syncTimer() {
    if (state.screen !== 'quiz' || state.isLocked) return;

    const remainingMs = Math.max(0, state.questionDeadline - performance.now());
    const secondsLeft = Math.ceil(remainingMs / 1000);

    let urgency = 'normal';
    if (secondsLeft <= 5) {
      urgency = 'critical';
    } else if (secondsLeft <= 10) {
      urgency = 'warning';
    }

    renderTimerSeconds(secondsLeft, urgency);

    if (remainingMs <= 0) {
      handleTimeExpired();
    }
  }

  function startTimer() {
    stopTimer();
    state.lastDisplayedSeconds = null;
    state.questionDeadline = performance.now() + QUESTION_DURATION_MS;
    syncTimer();
    state.timerId = setInterval(syncTimer, TIMER_TICK_MS);
  }

  /* ==================== QUIZ RENDERING & INTERACTION ==================== */

  function createOptionButton(optionText, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option-btn';
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', 'false');
    button.dataset.optionIndex = String(index);

    const letter = document.createElement('span');
    letter.className = 'option-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = OPTION_LETTERS[index];

    const label = document.createElement('span');
    label.className = 'option-text';
    label.textContent = optionText;

    const stateTag = document.createElement('span');
    stateTag.className = 'option-state-tag';
    stateTag.setAttribute('aria-hidden', 'true');

    button.append(letter, label, stateTag);
    return button;
  }

  function updateNextButtonLabel() {
    const isFinalQuestion = state.currentIndex === QUESTIONS.length - 1;
    const labelSpan = dom.nextQuestionBtn.querySelector('span');
    if (labelSpan) {
      labelSpan.textContent = isFinalQuestion ? 'View Results' : 'Next Question';
    }
  }

  function renderQuestion() {
    clearAutoAdvance();
    stopTimer();

    const total = QUESTIONS.length;
    const questionData = QUESTIONS[state.currentIndex];

    state.selectedIndex = null;
    state.isLocked = false;

    document.title = `Question ${state.currentIndex + 1} of ${total} — QUIZORA`;

    dom.questionCounter.textContent = `Question ${state.currentIndex + 1} of ${total}`;
    dom.questionCategory.textContent = questionData.category;
    dom.liveScore.textContent = String(state.score);

    dom.quizProgress.max = total;
    dom.quizProgress.value = state.currentIndex + 1;
    dom.quizProgress.setAttribute(
      'aria-valuetext',
      `Question ${state.currentIndex + 1} of ${total}`
    );

    dom.questionHeading.textContent = questionData.question;

    const optionButtons = questionData.options.map((text, idx) => createOptionButton(text, idx));
    dom.optionsGroup.replaceChildren(...optionButtons);

    dom.selectionHint.hidden = false;
    dom.selectionHint.textContent = 'Select an option, then lock in your answer.';

    dom.feedbackBanner.hidden = true;
    dom.feedbackBanner.dataset.state = 'neutral';

    dom.lockAnswerBtn.disabled = true;
    dom.nextQuestionBtn.disabled = true;
    updateNextButtonLabel();

    startTimer();
    dom.questionHeading.focus();
    announce(`Question ${state.currentIndex + 1} of ${total}: ${questionData.category}`);
  }

  function selectOption(index) {
    if (state.screen !== 'quiz' || state.isLocked) return;
    if (index < 0 || index >= QUESTIONS[state.currentIndex].options.length) return;

    state.selectedIndex = index;

    const buttons = dom.optionsGroup.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
      const isSelected = idx === index;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-checked', String(isSelected));
      const tag = btn.querySelector('.option-state-tag');
      if (tag) {
        tag.textContent = isSelected ? 'Selected' : '';
      }
    });

    dom.lockAnswerBtn.disabled = false;
    dom.selectionHint.textContent = `Option ${OPTION_LETTERS[index]} selected. Lock in your answer to continue.`;
  }

  function applyLockedOptionStyles(correctIndex, selectedIndex) {
    const buttons = dom.optionsGroup.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      btn.classList.remove('is-selected');
      const tag = btn.querySelector('.option-state-tag');

      if (idx === correctIndex) {
        btn.classList.add('is-correct');
        if (tag) tag.textContent = 'Correct';
      } else if (idx === selectedIndex) {
        btn.classList.add('is-incorrect');
        if (tag) tag.textContent = 'Your Pick';
      } else {
        btn.classList.add('is-muted');
        if (tag) tag.textContent = '';
      }
    });
  }

  function showFeedback(type, statusText, explanationText) {
    const iconMap = {
      correct: '✓',
      incorrect: '✕',
      timeout: '⏱'
    };

    dom.feedbackBanner.dataset.state = type;
    dom.feedbackIcon.textContent = iconMap[type] || '•';
    dom.feedbackStatus.textContent = statusText;
    dom.feedbackExplanation.textContent = explanationText;
    dom.feedbackBanner.hidden = false;
  }

  function lockAnswer() {
    if (state.screen !== 'quiz' || state.isLocked || state.selectedIndex === null) return;

    stopTimer();
    state.isLocked = true;
    dom.timerBadge.dataset.urgency = 'stopped';

    const questionData = QUESTIONS[state.currentIndex];
    const isCorrect = state.selectedIndex === questionData.correctIndex;

    if (isCorrect) {
      state.score += 1;
      dom.liveScore.textContent = String(state.score);
    }

    state.responses.push({
      questionIndex: state.currentIndex,
      selectedIndex: state.selectedIndex,
      correctIndex: questionData.correctIndex,
      isCorrect,
      timedOut: false
    });

    applyLockedOptionStyles(questionData.correctIndex, state.selectedIndex);

    dom.lockAnswerBtn.disabled = true;
    dom.nextQuestionBtn.disabled = false;
    dom.selectionHint.hidden = true;

    if (isCorrect) {
      showFeedback('correct', 'Correct! +1 point', questionData.explanation);
      announce(`Correct. ${questionData.explanation}`);
    } else {
      const correctOptionText = `${OPTION_LETTERS[questionData.correctIndex]}. ${questionData.options[questionData.correctIndex]}`;
      showFeedback(
        'incorrect',
        `Incorrect — Answer: ${correctOptionText}`,
        questionData.explanation
      );
      announce(`Incorrect. The correct answer is ${correctOptionText}.`);
    }

    dom.nextQuestionBtn.focus();
  }

  function handleTimeExpired() {
    if (state.screen !== 'quiz' || state.isLocked) return;

    stopTimer();
    state.isLocked = true;
    renderTimerSeconds(0, 'critical');

    const questionData = QUESTIONS[state.currentIndex];
    const isFinalQuestion = state.currentIndex === QUESTIONS.length - 1;

    state.responses.push({
      questionIndex: state.currentIndex,
      selectedIndex: null,
      correctIndex: questionData.correctIndex,
      isCorrect: false,
      timedOut: true
    });

    applyLockedOptionStyles(questionData.correctIndex, null);

    dom.lockAnswerBtn.disabled = true;
    dom.nextQuestionBtn.disabled = false;
    dom.selectionHint.hidden = true;

    const correctOptionText = `${OPTION_LETTERS[questionData.correctIndex]}. ${questionData.options[questionData.correctIndex]}`;
    const transitionNote = isFinalQuestion
      ? 'Opening your results...'
      : 'Advancing to the next question...';

    showFeedback(
      'timeout',
      `Time expired — Answer: ${correctOptionText}`,
      `${questionData.explanation} ${transitionNote}`
    );
    announce(`Time expired. The correct answer is ${correctOptionText}. ${transitionNote}`);

    clearAutoAdvance();
    state.autoAdvanceId = setTimeout(() => {
      advanceQuestion();
    }, AUTO_ADVANCE_DELAY_MS);
  }

  function advanceQuestion() {
    if (state.screen !== 'quiz' || !state.isLocked) return;

    clearAutoAdvance();
    stopTimer();

    if (state.currentIndex + 1 < QUESTIONS.length) {
      state.currentIndex += 1;
      renderQuestion();
    } else {
      showResults();
    }
  }

  /* ==================== RESULTS SCREEN & REVIEW ==================== */

  function getPerformanceSummary(percentage) {
    if (percentage >= 90) {
      return {
        tier: 'high',
        badge: 'Arena Champion',
        message: 'Outstanding command across all four disciplines—sharp accuracy under the clock.'
      };
    }
    if (percentage >= 70) {
      return {
        tier: 'high',
        badge: 'Sharp Thinker',
        message: 'Strong performance! You handled most topics confidently with solid speed.'
      };
    }
    if (percentage >= 50) {
      return {
        tier: 'mid',
        badge: 'Solid Foundation',
        message: 'A steady showing. Review the explanations below and try again to push past 70%.'
      };
    }
    return {
      tier: 'low',
      badge: 'Warm-Up Complete',
      message: 'Every arena run sharpens recall. Check the breakdown below and take another shot!'
    };
  }

  function createReviewItem(response, index) {
    const questionData = QUESTIONS[response.questionIndex];

    const li = document.createElement('li');
    li.className = 'review-item';

    const topRow = document.createElement('div');
    topRow.className = 'review-item-top';

    const numLabel = document.createElement('span');
    numLabel.className = 'review-item-num';
    numLabel.textContent = `Q${index + 1} · ${questionData.category}`;

    const statusPill = document.createElement('span');
    statusPill.className = 'review-status-pill';
    if (response.isCorrect) {
      statusPill.classList.add('review-status-pill--correct');
      statusPill.textContent = '✓ Correct';
    } else if (response.timedOut) {
      statusPill.classList.add('review-status-pill--timeout');
      statusPill.textContent = '⏱ Timed Out';
    } else {
      statusPill.classList.add('review-status-pill--incorrect');
      statusPill.textContent = '✕ Incorrect';
    }

    topRow.append(numLabel, statusPill);

    const questionText = document.createElement('p');
    questionText.className = 'review-question';
    questionText.textContent = questionData.question;

    const answersWrap = document.createElement('div');
    answersWrap.className = 'review-answers';

    const yourAnswerLine = document.createElement('p');
    yourAnswerLine.className = 'review-answer-line';
    const yourStrong = document.createElement('strong');
    yourStrong.textContent = 'Your answer: ';
    const yourText = response.selectedIndex === null
      ? 'No answer submitted (time expired)'
      : `${OPTION_LETTERS[response.selectedIndex]}. ${questionData.options[response.selectedIndex]}`;
    yourAnswerLine.append(yourStrong, document.createTextNode(yourText));

    const correctLine = document.createElement('p');
    correctLine.className = 'review-answer-line';
    const correctStrong = document.createElement('strong');
    correctStrong.textContent = 'Correct answer: ';
    const correctText = `${OPTION_LETTERS[response.correctIndex]}. ${questionData.options[response.correctIndex]}`;
    correctLine.append(correctStrong, document.createTextNode(correctText));

    answersWrap.append(yourAnswerLine, correctLine);

    li.append(topRow, questionText, answersWrap);
    return li;
  }

  function showResults() {
    stopTimer();
    clearAutoAdvance();
    setActiveScreen('results');

    const total = QUESTIONS.length;
    const correct = state.score;
    const missed = total - correct;
    const timedOutCount = state.responses.filter((r) => r.timedOut).length;
    const percentage = Math.round((correct / total) * 100);
    const summary = getPerformanceSummary(percentage);

    document.title = `Results: ${correct}/${total} (${percentage}%) — QUIZORA`;

    dom.resultsRing.value = percentage;
    dom.resultsRing.style.setProperty('--value', String(percentage));
    dom.resultsRing.dataset.tier = summary.tier;
    dom.resultsRing.setAttribute('aria-valuetext', `${percentage}%`);
    dom.resultsRingPercent.textContent = `${percentage}%`;

    dom.resultsTierBadge.textContent = summary.badge;
    dom.resultsMessage.textContent = summary.message;

    dom.metricScore.textContent = `${correct} / ${total}`;
    dom.metricCorrect.textContent = String(correct);
    dom.metricMissed.textContent = timedOutCount > 0
      ? `${missed} (${timedOutCount} timed out)`
      : String(missed);
    dom.metricPercentage.textContent = `${percentage}%`;

    const reviewItems = state.responses.map((res, idx) => createReviewItem(res, idx));
    dom.reviewList.replaceChildren(...reviewItems);

    dom.resultsHeading.focus();
    announce(`Quiz complete. You scored ${correct} out of ${total}, or ${percentage} percent. ${summary.badge}.`);
  }

  /* ==================== ENTRY / RESTART FLOWS ==================== */

  function startQuiz() {
    resetQuizState();
    setActiveScreen('quiz');
    renderQuestion();
  }

  function returnToWelcome() {
    resetQuizState();
    setActiveScreen('welcome');
    document.title = 'QUIZORA — Interactive Knowledge Arena';
    dom.startQuizBtn.focus();
    announce('Returned to the QUIZORA welcome screen.');
  }

  /* ==================== EVENT BINDINGS (INITIALIZED ONCE) ==================== */

  function handleOptionsClick(event) {
    const button = event.target.closest('.option-btn');
    if (!button || !dom.optionsGroup.contains(button)) return;
    const index = Number(button.dataset.optionIndex);
    if (!Number.isNaN(index)) {
      selectOption(index);
    }
  }

  function handleOptionsKeydown(event) {
    if (state.screen !== 'quiz' || state.isLocked) return;

    const arrowNext = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const arrowPrev = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    if (!arrowNext && !arrowPrev) return;

    const buttons = Array.from(dom.optionsGroup.querySelectorAll('.option-btn'));
    if (buttons.length === 0) return;

    event.preventDefault();
    const activeIdx = buttons.indexOf(document.activeElement);
    const baseIdx = activeIdx >= 0 ? activeIdx : (state.selectedIndex ?? 0);
    const delta = arrowNext ? 1 : -1;
    const nextIdx = (baseIdx + delta + buttons.length) % buttons.length;

    buttons[nextIdx].focus();
    selectOption(nextIdx);
  }

  function handleGlobalKeydown(event) {
    if (state.screen !== 'quiz' || state.isLocked) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key.toUpperCase();
    const keyMap = {
      '1': 0,
      '2': 1,
      '3': 2,
      '4': 3,
      A: 0,
      B: 1,
      C: 2,
      D: 3
    };

    if (Object.prototype.hasOwnProperty.call(keyMap, key)) {
      const targetIndex = keyMap[key];
      const buttons = dom.optionsGroup.querySelectorAll('.option-btn');
      if (buttons[targetIndex]) {
        selectOption(targetIndex);
        buttons[targetIndex].focus();
      }
    }
  }

  function handleVisibilityChange() {
    if (document.visibilityState === 'visible') {
      syncTimer();
    }
  }

  function init() {
    dom.startQuizBtn.addEventListener('click', startQuiz);
    dom.lockAnswerBtn.addEventListener('click', lockAnswer);
    dom.nextQuestionBtn.addEventListener('click', advanceQuestion);
    dom.restartQuizBtn.addEventListener('click', startQuiz);
    dom.backWelcomeBtn.addEventListener('click', returnToWelcome);

    dom.optionsGroup.addEventListener('click', handleOptionsClick);
    dom.optionsGroup.addEventListener('keydown', handleOptionsKeydown);
    document.addEventListener('keydown', handleGlobalKeydown);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    setActiveScreen('welcome');
  }

  init();
})();
