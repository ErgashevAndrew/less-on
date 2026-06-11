const studentData = {
  studentName: "Алиса",
  nextLessonDate: "2026-06-12",
  nextLessonTime: "15:30",
  lessonTopic: "Глаголы и повседневные действия",
  homework: "Повтори слова, выполни 3 упражнения и прослушай озвучку всех карточек."
};

const scheduleData = [
  { date: "2026-06-12", time: "15:30", topic: "Глаголы и повседневные действия", status: "planned" },
  { date: "2026-06-14", time: "16:10", topic: "My day: рассказ о себе", status: "planned" },
  { date: "2026-06-16", time: "15:00", topic: "Еда и напитки", status: "moved" },
  { date: "2026-06-18", time: "15:30", topic: "Погода и времена года", status: "planned" },
  { date: "2026-06-20", time: "14:40", topic: "Промежуточная практика", status: "done" }
];

const homeworkTasks = [
  {
    id: "task-1",
    title: "Выучи 10 новых слов",
    description: "Прочитай карточки и послушай произношение."
  },
  {
    id: "task-2",
    title: "Сделай 5 предложений",
    description: "Используй слова lesson, homework, friend, school, morning."
  },
  {
    id: "task-3",
    title: "Пройди тренировку 2 раза",
    description: "Сначала карточки, потом один любой игровой режим."
  },
  {
    id: "task-4",
    title: "Прослушай словарь",
    description: "Нажми кнопку озвучки у всех слов, которые вызывают трудности."
  }
];

const dictionary = [
  { word: "apple", translation: "яблоко", transcription: "[ˈæpəl]", example: "I eat an apple every morning.", learned: false },
  { word: "teacher", translation: "учитель", transcription: "[ˈtiːtʃər]", example: "Our teacher is very kind.", learned: false },
  { word: "lesson", translation: "урок", transcription: "[ˈlesən]", example: "We have an English lesson today.", learned: false },
  { word: "homework", translation: "домашнее задание", transcription: "[ˈhoʊmwɜːrk]", example: "My homework is on the desk.", learned: false },
  { word: "friend", translation: "друг", transcription: "[frend]", example: "My friend helps me every day.", learned: true },
  { word: "family", translation: "семья", transcription: "[ˈfæməli]", example: "My family lives in Moscow.", learned: true },
  { word: "school", translation: "школа", transcription: "[skuːl]", example: "I go to school by bus.", learned: false },
  { word: "window", translation: "окно", transcription: "[ˈwɪndoʊ]", example: "Please open the window.", learned: false },
  { word: "travel", translation: "путешествовать", transcription: "[ˈtrævəl]", example: "We travel in summer.", learned: false },
  { word: "beautiful", translation: "красивый", transcription: "[ˈbjuːtɪfəl]", example: "That is a beautiful picture.", learned: true },
  { word: "important", translation: "важный", transcription: "[ɪmˈpɔːrtənt]", example: "This is an important question.", learned: false },
  { word: "tired", translation: "уставший", transcription: "[ˈtaɪərd]", example: "I feel tired after school.", learned: false },
  { word: "hungry", translation: "голодный", transcription: "[ˈhʌŋɡri]", example: "I am hungry after the lesson.", learned: false },
  { word: "morning", translation: "утро", transcription: "[ˈmɔːrnɪŋ]", example: "Good morning, everyone!", learned: true },
  { word: "evening", translation: "вечер", transcription: "[ˈiːvnɪŋ]", example: "We read books in the evening.", learned: false },
  { word: "question", translation: "вопрос", transcription: "[ˈkwestʃən]", example: "I have one question for you.", learned: false },
  { word: "answer", translation: "ответ", transcription: "[ˈænsər]", example: "Please write your answer here.", learned: false },
  { word: "listen", translation: "слушать", transcription: "[ˈlɪsən]", example: "Listen carefully to the speaker.", learned: true },
  { word: "write", translation: "писать", transcription: "[raɪt]", example: "Write your name on the paper.", learned: false },
  { word: "choose", translation: "выбирать", transcription: "[tʃuːz]", example: "Choose the correct answer.", learned: false }
];

const initialLearnedWords = new Set(dictionary.filter((item) => item.learned).map((item) => item.word));

const STORAGE_KEYS = {
  homework: "student-homework-state",
  progress: "student-progress-state"
};

const state = {
  currentSection: "dashboard",
  currentMode: "cards",
  flashcardIndex: 0,
  match: {
    selectedWord: null,
    selectedTranslation: null,
    solvedPairs: 0
  },
  buildIndex: 0,
  buildAnswer: [],
  audioIndex: 0,
  audioAnswered: false,
  homeworkCompleted: loadHomeworkState(),
  progress: loadProgressState()
};

const els = {};

function $(selector, scope = document) {
  return scope.querySelector(selector);
}

function $all(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

function loadHomeworkState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.homework);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function loadProgressState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.progress);
    return saved
      ? JSON.parse(saved)
      : {
          correctAnswers: 0,
          wrongAnswers: 0,
          wordsLearned: 0
        };
  } catch {
    return { correctAnswers: 0, wrongAnswers: 0, wordsLearned: 0 };
  }
}

function saveHomeworkState() {
  localStorage.setItem(STORAGE_KEYS.homework, JSON.stringify(state.homeworkCompleted));
}

function saveProgressState() {
  localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(state.progress));
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(dateString));
}

function formatScheduleStatus(status) {
  const labels = {
    planned: "Запланирован",
    done: "Пройден",
    moved: "Перенесён"
  };
  return labels[status] || status;
}

function speakWord(word) {
  if (!("speechSynthesis" in window)) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-US";
  utterance.rate = 0.92;
  utterance.pitch = 1;

  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find((voice) => voice.lang === "en-US" || voice.lang.startsWith("en-US"));
  if (preferred) {
    utterance.voice = preferred;
  }

  window.speechSynthesis.speak(utterance);
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getCurrentWordList() {
  return dictionary;
}

function setActiveSection(sectionId) {
  state.currentSection = sectionId;
  $all(".section").forEach((section) => {
    section.classList.toggle("is-active", section.id === sectionId);
  });
  $all(".nav__link").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.section === sectionId);
  });
}

function setMode(mode) {
  state.currentMode = mode;
  $all(".training-tab").forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.mode === mode);
  });
  $all(".training-mode").forEach((panel) => {
    panel.classList.toggle("is-active", panel.id === `mode-${mode}`);
  });
}

function renderDashboard() {
  els.studentGreeting.textContent = `Привет, ${studentData.studentName}!`;
  els.heroText.textContent = `Сегодня у тебя фокус на теме: ${studentData.lessonTopic}. Ниже мы собрали расписание, задания и упражнения для быстрого повторения.`;
  els.nextLessonTopic.textContent = studentData.lessonTopic;
  els.nextLessonDatetime.textContent = `${formatDate(studentData.nextLessonDate)} в ${studentData.nextLessonTime}`;
  els.homeworkPreview.textContent = studentData.homework;
  els.upcomingTopic.textContent = scheduleData.find((item) => item.status !== "done")?.topic || studentData.lessonTopic;
}

function renderSchedule() {
  els.scheduleBody.innerHTML = scheduleData
    .map(
      (lesson) => `
        <tr>
          <td>${formatDate(lesson.date)}</td>
          <td>${lesson.time}</td>
          <td>${lesson.topic}</td>
          <td><span class="status status--${lesson.status}">${formatScheduleStatus(lesson.status)}</span></td>
        </tr>
      `
    )
    .join("");
}

function renderHomework() {
  els.homeworkText.textContent = studentData.homework;
  els.homeworkList.innerHTML = homeworkTasks
    .map(
      (task) => `
        <label class="check-item ${state.homeworkCompleted[task.id] ? "is-complete" : ""}">
          <input type="checkbox" data-homework-id="${task.id}" ${state.homeworkCompleted[task.id] ? "checked" : ""}>
          <span class="check-item__text">
            <strong>${task.title}</strong>
            <span>${task.description}</span>
          </span>
        </label>
      `
    )
    .join("");

  const completedCount = homeworkTasks.filter((task) => state.homeworkCompleted[task.id]).length;
  const total = homeworkTasks.length;
  const percent = Math.round((completedCount / total) * 100);
  els.homeworkProgressBar.style.width = `${percent}%`;
  els.homeworkProgressText.textContent = `${completedCount} из ${total} заданий выполнено (${percent}%).`;
}

function renderDictionary() {
  els.dictionaryGrid.innerHTML = getCurrentWordList()
    .map(
      (entry, index) => `
        <article class="word-card">
          <div class="word-card__top">
            <div>
              <p class="card-label">Слово ${index + 1}</p>
              <h3>${entry.word}</h3>
              <p class="word-card__meta">${entry.transcription}</p>
            </div>
            <button class="icon-btn" data-speak-word="${entry.word}" aria-label="Прослушать слово ${entry.word}">🔊</button>
          </div>
          <p><strong>Перевод:</strong> ${entry.translation}</p>
          <p class="word-card__example"><strong>Пример:</strong> ${entry.example}</p>
          <p class="word-card__meta">${entry.learned ? "Уже изучено" : "Нужно повторить"}</p>
        </article>
      `
    )
    .join("");
}

function renderProgress() {
  const learnedWords = dictionary.filter((word) => word.learned).length + state.progress.wordsLearned;
  const correctAnswers = state.progress.correctAnswers;
  const wrongAnswers = state.progress.wrongAnswers;
  const totalAnswers = correctAnswers + wrongAnswers;
  const success = totalAnswers ? Math.round((correctAnswers / totalAnswers) * 100) : 0;

  els.learnedWords.textContent = String(learnedWords);
  els.correctAnswers.textContent = String(correctAnswers);
  els.wrongAnswers.textContent = String(wrongAnswers);
  els.successRate.textContent = `${success}%`;
}

function refreshProgressAfterLearnedWord(word) {
  const entry = dictionary.find((item) => item.word === word);
  if (entry && !entry.learned) {
    entry.learned = true;
    state.progress.wordsLearned += 1;
    saveProgressState();
    renderDictionary();
    renderProgress();
  }
}

function updateHomeworkItem(id, checked) {
  state.homeworkCompleted[id] = checked;
  saveHomeworkState();
  renderHomework();
}

function setFlashcard(index) {
  const words = getCurrentWordList();
  state.flashcardIndex = (index + words.length) % words.length;
  const entry = words[state.flashcardIndex];

  els.flashcard.classList.remove("is-flipped");
  els.flashWord.textContent = entry.word;
  els.flashTranscription.textContent = entry.transcription;
  els.flashTranslation.textContent = entry.translation;
  els.flashExample.textContent = entry.example;
}

function flashcardNext() {
  setFlashcard(state.flashcardIndex + 1);
}

function renderMatchMode() {
  const words = shuffle(getCurrentWordList().slice(0, 8));
  const translations = shuffle(getCurrentWordList().slice(0, 8));
  state.match.selectedWord = null;
  state.match.selectedTranslation = null;
  state.match.solvedPairs = 0;

  els.matchWords.innerHTML = words
    .map(
      (entry) => `
        <button class="match-card" data-match-type="word" data-word="${entry.word}" ${entry.learned ? "title='Уже изучено'" : ""}>
          ${entry.word}
        </button>
      `
    )
    .join("");

  els.matchTranslations.innerHTML = translations
    .map(
      (entry) => `
        <button class="match-card" data-match-type="translation" data-translation="${entry.translation}">
          ${entry.translation}
        </button>
      `
    )
    .join("");

  els.matchResult.textContent = "Собери все пары, чтобы увидеть результат.";
}

function updateMatchSelection(button, type) {
  if (type === "word") {
    $all('[data-match-type="word"]', els.matchWords).forEach((item) => item.classList.remove("is-selected"));
    button.classList.add("is-selected");
    state.match.selectedWord = button.dataset.word;
  } else {
    $all('[data-match-type="translation"]', els.matchTranslations).forEach((item) => item.classList.remove("is-selected"));
    button.classList.add("is-selected");
    state.match.selectedTranslation = button.dataset.translation;
  }

  if (!state.match.selectedWord || !state.match.selectedTranslation) {
    return;
  }

  const entry = dictionary.find((item) => item.word === state.match.selectedWord);
  const isCorrect = entry && entry.translation === state.match.selectedTranslation;
  const wordButton = $(`[data-word="${state.match.selectedWord}"]`, els.matchWords);
  const translationButton = $(`[data-translation="${state.match.selectedTranslation}"]`, els.matchTranslations);

  if (isCorrect) {
    wordButton.classList.add("is-correct");
    translationButton.classList.add("is-correct");
    wordButton.disabled = true;
    translationButton.disabled = true;
    state.match.solvedPairs += 1;
    state.progress.correctAnswers += 1;
    refreshProgressAfterLearnedWord(entry.word);
    els.matchResult.textContent = `Верно: ${entry.word} = ${entry.translation}.`;
  } else {
    wordButton.classList.add("is-wrong");
    translationButton.classList.add("is-wrong");
    state.progress.wrongAnswers += 1;
    els.matchResult.textContent = "Неправильно, попробуй ещё раз.";
    setTimeout(() => {
      wordButton.classList.remove("is-wrong", "is-selected");
      translationButton.classList.remove("is-wrong", "is-selected");
    }, 700);
  }

  saveProgressState();
  renderProgress();

  state.match.selectedWord = null;
  state.match.selectedTranslation = null;
}

function setBuildWord(index) {
  state.buildIndex = (index + dictionary.length) % dictionary.length;
  state.buildAnswer = [];
  const entry = dictionary[state.buildIndex];
  els.buildTranslation.textContent = entry.translation;
  els.buildResult.textContent = "Выбери буквы, чтобы собрать слово.";
  els.buildResult.style.color = "";
  renderBuildAnswer();
  renderBuildLetters();
}

function renderBuildAnswer() {
  els.buildAnswer.innerHTML = state.buildAnswer.length
    ? state.buildAnswer.map((letter) => `<span class="answer-chip">${letter}</span>`).join("")
    : "<span class='word-card__meta'>Поле ответа пока пустое</span>";
}

function renderBuildLetters() {
  const word = dictionary[state.buildIndex].word;
  const letters = shuffle(word.split(""));
  els.buildLetters.innerHTML = letters
    .map(
      (letter, index) => `
        <button class="letter-btn" data-letter-index="${index}" data-letter="${letter}">${letter}</button>
      `
    )
    .join("");
}

function checkBuildAnswer() {
  const target = dictionary[state.buildIndex].word;
  const answer = state.buildAnswer.join("");
  if (answer === target) {
    els.buildResult.textContent = `Верно! ${target} - правильный ответ.`;
    els.buildResult.style.color = "var(--success)";
    state.progress.correctAnswers += 1;
    refreshProgressAfterLearnedWord(target);
    saveProgressState();
    renderProgress();
    setTimeout(() => setBuildWord(state.buildIndex + 1), 900);
  } else {
    els.buildResult.textContent = `Пока не точно. Правильное слово: ${target}.`;
    els.buildResult.style.color = "var(--danger)";
    state.progress.wrongAnswers += 1;
    saveProgressState();
    renderProgress();
  }
}

function renderAudioQuiz(index) {
  state.audioIndex = (index + dictionary.length) % dictionary.length;
  state.audioAnswered = false;
  const correctWord = dictionary[state.audioIndex];
  const options = shuffle(
    [correctWord, ...shuffle(dictionary.filter((item) => item.word !== correctWord.word)).slice(0, 3)]
  );

  els.audioResult.textContent = "После ответа можно перейти к следующему вопросу.";
  els.audioOptions.innerHTML = options
    .map(
      (entry) => `
        <button class="option-btn" data-option="${entry.word}">${entry.word}</button>
      `
    )
    .join("");
}

function evaluateAudioAnswer(choice) {
  if (state.audioAnswered) {
    return;
  }

  const correctWord = dictionary[state.audioIndex].word;
  const isCorrect = choice === correctWord;
  state.audioAnswered = true;

  $all(".option-btn", els.audioOptions).forEach((button) => {
    if (button.dataset.option === correctWord) {
      button.classList.add("is-correct");
    } else if (button.dataset.option === choice && !isCorrect) {
      button.classList.add("is-wrong");
    }
    button.disabled = true;
  });

  if (isCorrect) {
    els.audioResult.textContent = `Верно! Это слово ${correctWord}.`;
    state.progress.correctAnswers += 1;
    refreshProgressAfterLearnedWord(correctWord);
  } else {
    els.audioResult.textContent = `Неверно. Правильный ответ: ${correctWord}.`;
    state.progress.wrongAnswers += 1;
  }

  saveProgressState();
  renderProgress();
}

function resetProgress() {
  state.homeworkCompleted = {};
  state.progress = { correctAnswers: 0, wrongAnswers: 0, wordsLearned: 0 };
  dictionary.forEach((word) => {
    word.learned = initialLearnedWords.has(word.word);
  });
  localStorage.removeItem(STORAGE_KEYS.homework);
  localStorage.removeItem(STORAGE_KEYS.progress);
  renderHomework();
  renderProgress();
  renderDictionary();
}

function bindEvents() {
  $all(".nav__link").forEach((button) => {
    button.addEventListener("click", () => setActiveSection(button.dataset.section));
  });

  $all("[data-scroll]").forEach((button) => {
    button.addEventListener("click", () => setActiveSection(button.dataset.scroll));
  });

  $all(".training-tab").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });

  els.flashcard.addEventListener("click", () => els.flashcard.classList.toggle("is-flipped"));
  els.flashcard.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      els.flashcard.classList.toggle("is-flipped");
    }
  });

  els.speakCardWord.addEventListener("click", () => speakWord(dictionary[state.flashcardIndex].word));
  els.nextCardWord.addEventListener("click", flashcardNext);
  els.knowWord.addEventListener("click", () => {
    state.progress.correctAnswers += 1;
    refreshProgressAfterLearnedWord(dictionary[state.flashcardIndex].word);
    saveProgressState();
    renderProgress();
    flashcardNext();
  });
  els.repeatWord.addEventListener("click", () => {
    state.progress.wrongAnswers += 1;
    saveProgressState();
    renderProgress();
    flashcardNext();
  });

  els.resetMatch.addEventListener("click", renderMatchMode);
  els.matchWords.addEventListener("click", (event) => {
    const button = event.target.closest("[data-match-type='word']");
    if (button && !button.disabled) {
      updateMatchSelection(button, "word");
    }
  });
  els.matchTranslations.addEventListener("click", (event) => {
    const button = event.target.closest("[data-match-type='translation']");
    if (button && !button.disabled) {
      updateMatchSelection(button, "translation");
    }
  });

  els.clearBuild.addEventListener("click", () => {
    state.buildAnswer = [];
    renderBuildAnswer();
  });
  els.checkBuild.addEventListener("click", checkBuildAnswer);
  els.buildLetters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-letter]");
    if (!button) {
      return;
    }
    state.buildAnswer.push(button.dataset.letter);
    button.disabled = true;
    renderBuildAnswer();
  });
  els.buildAnswer.addEventListener("click", (event) => {
    const chip = event.target.closest(".answer-chip");
    if (!chip) {
      return;
    }
    const index = Array.from(els.buildAnswer.querySelectorAll(".answer-chip")).indexOf(chip);
    const removed = state.buildAnswer.splice(index, 1)[0];
    const button = $(`.letter-btn[data-letter="${removed}"]:disabled`, els.buildLetters);
    if (button) {
      button.disabled = false;
    }
    renderBuildAnswer();
  });

  els.playAudioWord.addEventListener("click", () => speakWord(dictionary[state.audioIndex].word));
  els.nextAudioQuestion.addEventListener("click", () => renderAudioQuiz(state.audioIndex + 1));
  els.audioOptions.addEventListener("click", (event) => {
    const button = event.target.closest(".option-btn");
    if (button) {
      evaluateAudioAnswer(button.dataset.option);
    }
  });

  els.resetProgress.addEventListener("click", resetProgress);

  document.addEventListener("click", (event) => {
    const speakButton = event.target.closest("[data-speak-word]");
    if (speakButton) {
      speakWord(speakButton.dataset.speakWord);
    }
  });
}

function cacheElements() {
  els.studentGreeting = $("#studentGreeting");
  els.heroText = $("#heroText");
  els.nextLessonTopic = $("#nextLessonTopic");
  els.nextLessonDatetime = $("#nextLessonDatetime");
  els.homeworkPreview = $("#homeworkPreview");
  els.upcomingTopic = $("#upcomingTopic");
  els.scheduleBody = $("#scheduleBody");
  els.homeworkText = $("#homeworkText");
  els.homeworkList = $("#homeworkList");
  els.homeworkProgressBar = $("#homeworkProgressBar");
  els.homeworkProgressText = $("#homeworkProgressText");
  els.dictionaryGrid = $("#dictionaryGrid");
  els.flashcard = $("#flashcard");
  els.flashWord = $("#flashWord");
  els.flashTranscription = $("#flashTranscription");
  els.flashTranslation = $("#flashTranslation");
  els.flashExample = $("#flashExample");
  els.speakCardWord = $("#speakCardWord");
  els.nextCardWord = $("#nextCardWord");
  els.knowWord = $("#knowWord");
  els.repeatWord = $("#repeatWord");
  els.matchWords = $("#matchWords");
  els.matchTranslations = $("#matchTranslations");
  els.matchResult = $("#matchResult");
  els.resetMatch = $("#resetMatch");
  els.buildTranslation = $("#buildTranslation");
  els.buildAnswer = $("#buildAnswer");
  els.buildLetters = $("#buildLetters");
  els.buildResult = $("#buildResult");
  els.clearBuild = $("#clearBuild");
  els.checkBuild = $("#checkBuild");
  els.playAudioWord = $("#playAudioWord");
  els.nextAudioQuestion = $("#nextAudioQuestion");
  els.audioOptions = $("#audioOptions");
  els.audioResult = $("#audioResult");
  els.learnedWords = $("#learnedWords");
  els.correctAnswers = $("#correctAnswers");
  els.wrongAnswers = $("#wrongAnswers");
  els.successRate = $("#successRate");
  els.resetProgress = $("#resetProgress");
}

function init() {
  cacheElements();
  renderDashboard();
  renderSchedule();
  renderHomework();
  renderDictionary();
  renderProgress();
  setFlashcard(0);
  renderMatchMode();
  setBuildWord(0);
  renderAudioQuiz(0);
  bindEvents();
  setActiveSection("dashboard");
  setMode("cards");

  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = () => {};
  }
}

document.addEventListener("DOMContentLoaded", init);
