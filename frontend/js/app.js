import { deleteStory, getStories, saveStory } from "./storage.js";
import { startKaraoke } from "./karaoke.js";
import {
  deleteFlashcard,
  getFlashcards,
  getFlashcardsWithCount,
} from "./supabase.js";

const API_URL = "https://lire-des-histoires.onrender.com";
const homeScreen = document.querySelector("#home-screen");
const libraryScreen = document.querySelector("#library-screen");
const readerScreen = document.querySelector("#reader-screen");
const addScreen = document.querySelector("#add-screen");
const flashcardsScreen = document.querySelector("#flashcards-screen");
const quizScreen = document.querySelector("#quiz-screen");
const statisticsScreen = document.querySelector("#statistics-screen");
const openStatisticsCard = document.querySelector("#open-statistics-card");
const backHomeFromStatisticsButton = document.querySelector("#back-home-from-statistics");
const statisticsQuizMeter = document.querySelector("#statistics-quiz-meter");
const statisticsQuizPrecision = document.querySelector("#statistics-quiz-precision");
const statisticsFlashcardMeter = document.querySelector("#statistics-flashcard-meter");
const statisticsFlashcardRetention = document.querySelector("#statistics-flashcard-retention");
const statisticsActivitySummary = document.querySelector("#statistics-activity-summary");
const statisticsQuizBreakdown = document.querySelector("#statistics-quiz-breakdown");
const statisticsWeakTopics = document.querySelector("#statistics-weak-topics");
const statisticsNoWeakTopics = document.querySelector("#statistics-no-weak-topics");
const statisticsMasteredCards = document.querySelector("#statistics-mastered-cards");
const statisticsTotalCards = document.querySelector("#statistics-total-cards");
const statisticsMasteryMeter = document.querySelector("#statistics-mastery-meter");
const statisticsMasteryFill = document.querySelector("#statistics-mastery-fill");
const statisticsDifficultCards = document.querySelector("#statistics-difficult-cards");
const statisticsNoDifficultCards = document.querySelector("#statistics-no-difficult-cards");
const storyList = document.querySelector("#story-list");
const emptyLibrary = document.querySelector("#empty-library");
const statusMessage = document.querySelector("#status-message");
const karaokeDiagnostic = document.querySelector("#karaoke-diagnostic");
const openLibraryButton = document.querySelector("#open-library-button");
const openFlashcardsButton = document.querySelector("#open-flashcards-button");
const openQuizButton = document.querySelector("#open-quiz-button");
const addTextButton = document.querySelector("#add-text-button");
const backHomeFromLibraryButton = document.querySelector("#back-home-from-library");
const backHomeFromFlashcardsButton = document.querySelector("#back-home-from-flashcards");
const backHomeFromQuizButton = document.querySelector("#back-home-from-quiz");
const backHomeFromQuizCompleteButton = document.querySelector("#back-home-from-quiz-complete");
const quizLoading = document.querySelector("#quiz-loading");
const quizLoadingMessage = document.querySelector("#quiz-loading-message");
const quizStoryPicker = document.querySelector("#quiz-story-picker");
const quizStorySelect = document.querySelector("#quiz-story-select");
const quizLevelSelect = document.querySelector("#quiz-level-select");
const startQuizButton = document.querySelector("#start-quiz-button");
const quizQuestionProgress = document.querySelector("#quiz-question-progress");
const quizQuestionCard = document.querySelector("#quiz-question-card");
const quizQuestionNumber = document.querySelector("#quiz-question-number");
const quizQuestionText = document.querySelector("#quiz-question-text");
const quizQuestionAudioButton = document.querySelector("#quiz-question-audio-button");
const quizOptions = document.querySelector("#quiz-options");
const quizAnswerFeedback = document.querySelector("#quiz-answer-feedback");
const quizExplanation = document.querySelector("#quiz-explanation");
const quizNextButton = document.querySelector("#quiz-next-button");
const quizCompletion = document.querySelector("#quiz-completion");
const quizScore = document.querySelector("#quiz-score");
const backHomeFromReaderButton = document.querySelector("#back-home-from-reader");
const backToLibraryButton = document.querySelector("#back-to-library");
const quizFromReaderButton = document.querySelector("#quiz-from-reader-button");
const cancelAddButton = document.querySelector("#cancel-add-button");
const storyForm = document.querySelector("#story-form");
const storyText = document.querySelector("#story-text");
const storyLevel = document.querySelector("#story-level");
const saveButton = document.querySelector("#save-button");
const storyWordCount = document.querySelector("#story-word-count");
const STORY_WORD_LIMIT = 600;
const readerTitle = document.querySelector("#reader-title");
const readerLines = document.querySelector("#reader-lines");
const playButton = document.querySelector("#play-button");
const translateButton = document.querySelector("#translate-button");
const speedSelect = document.querySelector("#speed-select");
const dictionaryModal = document.querySelector("#dictionary-modal");
const modalWord = document.querySelector("#modal-word");
const modalTranslation = document.querySelector("#modal-translation");
const dictionaryFeedback = document.querySelector("#dictionary-feedback");
const closeDictionaryModalButton = document.querySelector("#close-dictionary-modal");
const listenWordButton = document.querySelector("#listen-word-button");
const saveDictionaryFlashcardButton = document.querySelector("#save-dictionary-flashcard-button");
const flashcardPanel = document.querySelector("#flashcard-panel");
const flashcardCount = document.querySelector("#flashcard-count");
const flashcardFrench = document.querySelector("#flashcard-french");
const deleteFlashcardButton = document.querySelector("#delete-flashcard-button");
const flashcardAudioButton = document.querySelector("#flashcard-audio-button");
const flashcardAnswerForm = document.querySelector("#flashcard-answer-form");
const flashcardAnswerLabel = document.querySelector('label[for="flashcard-answer"]');
const flashcardSubmitButton = document.querySelector("#flashcard-submit-button");
const flashcardAnswer = document.querySelector("#flashcard-answer");
const showAnswerButton = document.querySelector("#show-answer-btn");
const answerContainer = document.querySelector("#answer-container");
const flashcardRatingButtons = document.querySelector("#flashcard-rating-buttons");
const flashcardFeedback = document.querySelector("#flashcard-feedback");
const flashcardsEmpty = document.querySelector("#flashcards-empty");
const audioPlayer = document.getElementById("player");
if (!audioPlayer) {
  throw new Error("No se encontró el reproductor de audio.");
}
window.audioPlayer = audioPlayer;

let stories = [];
let currentStoryText = "";
let currentStoryId = null;
let currentAudioText = null;
let currentAudioUrl = null;
let karaokeUnavailableForCurrentAudio = false;
let wordAudioUrl = null;
let dictionaryAudio = null;
let dictionaryAudioController = null;
let currentWordBoundaries = [];
window.wordBoundaries = currentWordBoundaries;
let wordElements = [];
let flashcards = [];
let totalTarjetas = 0;
let currentFlashcardIndex = 0;
let flashcardAudioUrl = null;
let savedFlashcardIndex = 0;
let flashcardIndexInitialized = false;
let stopKaraoke = () => {};
let translationController = null;
let wordLookupController = null;
let currentDictionaryWordElement = null;
let currentDictionaryWord = "";
let currentDictionaryTranslation = "";
let currentDictionaryContextSentence = "";
let currentDictionaryContextTranslation = "";
let quizRequestController = null;
let quizFlowId = 0;
let quizQuestions = [];
let currentQuestionIndex = 0;
let selectedAnswer = null;
let quizCorrectCount = 0;
let quizContextSaved = false;
let quizAttemptSaved = false;
let quizAudio = null;
let quizAudioUrl = null;
let quizAudioController = null;
let quizAudioRequestId = 0;
let activeQuizAudioButton = null;
let flashcardAttemptSaved = false;
let flashcardAttemptRating = null;

const STORY_PROGRESS_KEY = "story_progress";
const FLASHCARD_INDEX_KEY = "flashcard_index";
const STORY_ID_KEY = "story_id";
const STORY_SCROLL_KEY = "story_scroll";
const STORY_AUDIO_TIME_KEY = "story_audio_time";
let pendingSavedAudioTime = 0;
let lastStoryProgressSave = 0;

const flashcardNextButton = document.querySelector("#flashcard-next-button");

function saveStoryProgress() {
  if (!currentStoryId) {
    return;
  }

  const progress = {
    storyId: currentStoryId,
    scrollY: window.scrollY,
    readerScrollTop: readerLines.scrollTop,
    audioTime: Number.isFinite(audioPlayer.currentTime) ? audioPlayer.currentTime : 0,
  };

  try {
    localStorage.setItem(STORY_PROGRESS_KEY, JSON.stringify(progress));
    localStorage.setItem(STORY_ID_KEY, currentStoryId);
    localStorage.setItem(STORY_SCROLL_KEY, String(progress.scrollY));
    localStorage.setItem(STORY_AUDIO_TIME_KEY, String(progress.audioTime));
  } catch {
    // localStorage can be unavailable in private or restricted browsing contexts.
  }
}

function clearStoryProgress() {
  try {
    localStorage.removeItem(STORY_PROGRESS_KEY);
    localStorage.removeItem(STORY_ID_KEY);
    localStorage.removeItem(STORY_SCROLL_KEY);
    localStorage.removeItem(STORY_AUDIO_TIME_KEY);
  } catch {
    // localStorage can be unavailable in private or restricted browsing contexts.
  }
}

function getSavedStoryProgress() {
  try {
    const saved = localStorage.getItem(STORY_PROGRESS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }

    const storyId = localStorage.getItem(STORY_ID_KEY);
    if (!storyId) {
      return null;
    }
    return {
      storyId,
      scrollY: Number(localStorage.getItem(STORY_SCROLL_KEY) || 0),
      readerScrollTop: Number(localStorage.getItem(STORY_SCROLL_KEY) || 0),
      audioTime: Number(localStorage.getItem(STORY_AUDIO_TIME_KEY) || 0),
    };
  } catch {
    return null;
  }
}

function saveFlashcardIndex() {
  try {
    if (!flashcards.length) {
      localStorage.removeItem(FLASHCARD_INDEX_KEY);
      savedFlashcardIndex = 0;
      return;
    }
    localStorage.setItem(FLASHCARD_INDEX_KEY, String(currentFlashcardIndex));
    savedFlashcardIndex = currentFlashcardIndex;
  } catch {
    // localStorage can be unavailable in private or restricted browsing contexts.
  }
}

function clearFlashcardIndex() {
  try {
    localStorage.removeItem(FLASHCARD_INDEX_KEY);
  } catch {
    // localStorage can be unavailable in private or restricted browsing contexts.
  }
  savedFlashcardIndex = 0;
  flashcardIndexInitialized = true;
}

function getSavedFlashcardIndex() {
  try {
    const saved = localStorage.getItem(FLASHCARD_INDEX_KEY);
    if (saved === null) {
      return null;
    }
    const index = Number(saved);
    return Number.isInteger(index) && index >= 0 ? index : null;
  } catch {
    return null;
  }
}

function setCurrentFlashcardIndex(index) {
  if (!flashcards.length) {
    currentFlashcardIndex = 0;
    savedFlashcardIndex = 0;
    clearFlashcardIndex();
    return;
  }

  const nextIndex = typeof index === "function"
    ? index(currentFlashcardIndex)
    : index;
  currentFlashcardIndex = Number.isInteger(nextIndex) && nextIndex >= 0
    ? nextIndex
    : 0;
  savedFlashcardIndex = currentFlashcardIndex;

  try {
    localStorage.setItem(FLASHCARD_INDEX_KEY, String(currentFlashcardIndex));
  } catch {
    // localStorage can be unavailable in private or restricted browsing contexts.
  }
}

function advanceFlashcard() {
  if (!flashcards.length) {
    return;
  }

  setCurrentFlashcardIndex((previousIndex) =>
    previousIndex + 1 < flashcards.length
      ? previousIndex + 1
      : 0
  );

  renderCurrentFlashcard(true);
}

function initializeFlashcardIndex() {
  if (flashcardIndexInitialized) {
    return;
  }

  flashcardIndexInitialized = true;
  const savedIndex = getSavedFlashcardIndex();
  savedFlashcardIndex = savedIndex === null ? 0 : savedIndex;
  currentFlashcardIndex = savedFlashcardIndex;
}

async function readApiError(response) {
  const body = await response.text();
  if (!body) {
    return `Error del servidor (${response.status}).`;
  }

  try {
    const details = JSON.parse(body);
    if (typeof details?.error === "string") {
      return details.error;
    }
    if (typeof details?.detail === "string") {
      return details.detail;
    }
    return details?.message ?? `Error del servidor (${response.status}).`;
  } catch {
    return body;
  }
}

async function postApi(path, text, signal) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal,
  });

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }
  return response.json();
}

function waitForRetry(signal) {
  return new Promise((resolve, reject) => {
    const cleanup = () => signal.removeEventListener("abort", onAbort);
    const onAbort = () => {
      clearTimeout(timeoutId);
      cleanup();
      const error = new Error("Solicitud cancelada.");
      error.name = "AbortError";
      reject(error);
    };
    const timeoutId = setTimeout(() => {
      cleanup();
      resolve();
    }, 2000);

    if (signal.aborted) {
      onAbort();
    } else {
      signal.addEventListener("abort", onAbort, { once: true });
    }
  });
}

async function postAudio(text, signal, includeWordBoundaries = false, rate = "+0%") {
  const response = await fetch(`${API_URL}/api/audio`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      include_word_boundaries: includeWordBoundaries,
      rate,
    }),
    signal,
  });

  if (!response.ok) {
    if (includeWordBoundaries) {
      const responseText = await response.text();
      throw new Error(
        `HTTP ${response.status}. Respuesta: ${previewDiagnosticText(responseText)}`,
      );
    }
    throw new Error(await readApiError(response));
  }

  if (includeWordBoundaries) {
    const responseText = await response.text();
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (error) {
      throw new Error(
        `Error de parseo de WordBoundary: ${error.message}. Respuesta: ${previewDiagnosticText(responseText)}`,
      );
    }
    if (
      typeof result?.audio_base64 !== "string"
      || !result.audio_base64
      || !Array.isArray(result.word_boundaries)
      || !result.word_boundaries.length
      || result.word_boundaries.some((boundary) =>
        typeof boundary?.text !== "string"
        || !boundary.text.trim()
        || !Number.isFinite(boundary.offset)
        || boundary.offset < 0
        || !Number.isFinite(boundary.duration)
        || boundary.duration <= 0)
    ) {
      throw new Error(
        `Formato inesperado de WordBoundary. Respuesta: ${previewDiagnosticText(responseText)}`,
      );
    }

    let audioData;
    try {
      audioData = atob(result.audio_base64);
    } catch (error) {
      throw new Error(
        `No se pudo decodificar el audio con WordBoundary: ${error.message}. `
        + `Respuesta: ${previewDiagnosticText(responseText)}`,
      );
    }
    const audioBytes = new Uint8Array(audioData.length);
    for (let index = 0; index < audioData.length; index += 1) {
      audioBytes[index] = audioData.charCodeAt(index);
    }
    const audioBlob = new Blob([audioBytes], { type: "audio/mpeg" });
    if (!audioBlob.size) {
      throw new Error("El servidor devolvió un archivo de audio vacío.");
    }
    return { audioBlob, wordBoundaries: result.word_boundaries };
  }

  const audioBlob = await response.blob();
  if (!audioBlob.size || !audioBlob.type.startsWith("audio/")) {
    throw new Error("El servidor no devolvió un archivo de audio válido.");
  }
  return audioBlob;
}

function previewDiagnosticText(text) {
  let trimmedText = String(text || "").trim();
  try {
    const result = JSON.parse(trimmedText);
    if (result && typeof result === "object" && !Array.isArray(result)) {
      const diagnosticResult = { ...result };
      if (typeof diagnosticResult.audio_base64 === "string") {
        diagnosticResult.audio_base64 =
          `[omitido: ${diagnosticResult.audio_base64.length} caracteres]`;
      }
      trimmedText = JSON.stringify(diagnosticResult);
    }
  } catch {
    // Keep malformed responses raw so parsing failures can be diagnosed.
  }

  const limit = 1200;
  return trimmedText.length > limit
    ? `${trimmedText.slice(0, limit)}… [respuesta truncada]`
    : trimmedText || "(respuesta vacía)";
}

function showKaraokeDiagnostic(message, state = "warning") {
  karaokeDiagnostic.textContent = message;
  karaokeDiagnostic.dataset.state = state;
  karaokeDiagnostic.hidden = !message;
}

function loadAudioMetadata(audio, source) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("error", onError);
    };
    const onLoaded = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("No se pudieron leer los datos del archivo de audio."));
    };

    audio.addEventListener("loadedmetadata", onLoaded, { once: true });
    audio.addEventListener("error", onError, { once: true });
    audio.src = source;
    audio.load();
  });
}

async function postFlashcardValidation(userAnswer, correctAnswer, originalText) {
  const response = await fetch(`${API_URL}/api/validate_flashcard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_answer: userAnswer,
      correct_answer: correctAnswer,
      original_text: originalText,
    }),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }
  return response.json();
}

async function postFlashcardSchedule(flashcardId, tipoRespuesta) {
  const response = await fetch(`${API_URL}/api/schedule_flashcard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      flashcard_id: flashcardId,
      tipo_respuesta: tipoRespuesta,
    }),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }
  return response.json();
}

async function postAttempt(tipo, acierto, tema, historiaId = null) {
  const normalizedTema = typeof tema === "string" ? tema.trim() : "";
  const normalizedHistoriaId = typeof historiaId === "string"
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(historiaId)
    ? historiaId
    : null;
  if (!["quiz", "flashcard"].includes(tipo) || typeof acierto !== "boolean" || !normalizedTema) {
    throw new Error("Los datos del intento no son válidos.");
  }

  const response = await fetch(`${API_URL}/api/guardar_intento`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tipo,
      acierto,
      tema: normalizedTema,
      historia_id: normalizedHistoriaId,
    }),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  const result = await response.json();
  if (!result?.intento) {
    throw new Error("El servidor no confirmó el guardado del intento.");
  }
  return result.intento;
}

async function translateText(text, parentSignal) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 120000);
  const abortFromParent = () => controller.abort();
  parentSignal?.addEventListener("abort", abortFromParent, { once: true });

  try {
    const result = await postApi("/api/translate", text, controller.signal);
    if (typeof result.translation !== "string") {
      throw new Error("El servidor devolvió una traducción inválida.");
    }
    return result.translation;
  } catch (error) {
    if (controller.signal.aborted && !parentSignal?.aborted) {
      throw new Error("La traducción tardó más de 2 minutos y se canceló.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
    parentSignal?.removeEventListener("abort", abortFromParent);
  }
}

function showScreen(screenName) {
  homeScreen.hidden = screenName !== "home";
  libraryScreen.hidden = screenName !== "library";
  readerScreen.hidden = screenName !== "reader";
  addScreen.hidden = screenName !== "add";
  flashcardsScreen.hidden = screenName !== "flashcards";
  quizScreen.hidden = screenName !== "quiz";
  statisticsScreen.hidden = screenName !== "statistics";
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  if (isError) {
    statusMessage.dataset.state = "error";
  } else {
    statusMessage.removeAttribute("data-state");
  }
}

async function openStatistics() {
  showScreen("statistics");
  statisticsQuizBreakdown.replaceChildren();
  statisticsWeakTopics.replaceChildren();
  statisticsDifficultCards.replaceChildren();
  statisticsNoWeakTopics.hidden = true;
  statisticsNoDifficultCards.hidden = true;
  setStatus("Cargando estadísticas…");

  try {
    const response = await fetch(`${API_URL}/api/estadisticas`);
    if (!response.ok) {
      throw new Error(await readApiError(response));
    }

    const statistics = await response.json();
    const quiz = statistics?.quiz;
    const flashcardsStats = statistics?.flashcards;
    if (!isValidPercentage(quiz?.precision_global)
      || !Number.isInteger(quiz?.total_respondidas)
      || quiz.total_respondidas < 0
      || !Array.isArray(quiz?.desglose)
      || quiz.desglose.some((category) =>
        typeof category?.categoria !== "string" || !isValidPercentage(category?.porcentaje))
      || !Array.isArray(quiz?.puntos_debiles)
      || quiz.puntos_debiles.some((topic) =>
        typeof topic?.tema !== "string"
        || !Number.isInteger(topic?.fallos)
        || topic.fallos < 0
        || !isValidPercentage(topic?.porcentaje))
      || !isValidPercentage(flashcardsStats?.tasa_retencion)
      || !Number.isInteger(flashcardsStats?.tarjetas_dominadas)
      || flashcardsStats.tarjetas_dominadas < 0
      || !Number.isInteger(flashcardsStats?.total_tarjetas)
      || flashcardsStats.total_tarjetas < flashcardsStats.tarjetas_dominadas
      || !Number.isInteger(flashcardsStats?.total_repasadas)
      || flashcardsStats.total_repasadas < 0
      || !Array.isArray(flashcardsStats?.tarjetas_dificiles)
      || flashcardsStats.tarjetas_dificiles.some((card) =>
        typeof card?.frente !== "string"
        || !Number.isInteger(card?.fallos)
        || card.fallos < 0
        || !Number.isInteger(card?.nivel_dominio)
        || card.nivel_dominio < 0)
    ) {
      throw new Error("El servidor devolvió estadísticas inválidas.");
    }

    setStatisticsMeter(statisticsQuizMeter, statisticsQuizPrecision, quiz.precision_global);
    setStatisticsMeter(
      statisticsFlashcardMeter,
      statisticsFlashcardRetention,
      flashcardsStats.tasa_retencion,
    );
    statisticsActivitySummary.textContent =
      `Has respondido ${quiz.total_respondidas} preguntas y repasado ${flashcardsStats.total_repasadas} tarjetas.`;
    renderQuizBreakdown(quiz.desglose);
    renderWeakTopics(quiz.puntos_debiles);
    renderFlashcardStatistics(flashcardsStats);
    setStatus("");
  } catch (error) {
    setStatus(
      error instanceof Error ? error.message : "No se pudieron cargar las estadísticas.",
      true,
    );
  }
}

function isValidPercentage(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
}

function formatPercentage(value) {
  return `${value.toLocaleString("es-ES", { maximumFractionDigits: 2 })}%`;
}

function setStatisticsMeter(meter, valueElement, value) {
  const percentage = Math.min(100, Math.max(0, value));
  const text = formatPercentage(percentage);
  valueElement.textContent = text;
  meter.style.setProperty("--statistics-value", `${percentage}%`);
  meter.setAttribute("aria-valuenow", String(percentage));
  meter.setAttribute("aria-valuetext", text);
}

function renderQuizBreakdown(categories) {
  for (const category of categories) {
    const item = document.createElement("li");
    item.className = "statistics-breakdown-item";

    const heading = document.createElement("div");
    heading.className = "statistics-breakdown-heading";
    const name = document.createElement("span");
    name.textContent = category.categoria;
    const percentage = document.createElement("strong");
    percentage.textContent = formatPercentage(category.porcentaje);
    heading.append(name, percentage);

    const track = document.createElement("div");
    track.className = "statistics-horizontal-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", category.categoria);
    track.setAttribute("aria-valuenow", String(category.porcentaje));
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    const fill = document.createElement("span");
    fill.style.width = `${category.porcentaje}%`;
    track.append(fill);
    item.append(heading, track);
    statisticsQuizBreakdown.append(item);
  }
}

function renderWeakTopics(topics) {
  const weakTopics = topics
    .filter((topic) => topic.tema.trim() && topic.fallos > 0)
    .slice(0, 3);
  for (const topic of weakTopics) {
    const item = document.createElement("li");
    item.className = "statistics-tag";
    item.textContent =
      `${topic.tema} · ${formatPercentage(topic.porcentaje)} · ${topic.fallos} fallos`;
    statisticsWeakTopics.append(item);
  }
  statisticsNoWeakTopics.hidden = weakTopics.length > 0;
}

function renderFlashcardStatistics(flashcardsStats) {
  statisticsMasteredCards.textContent = String(flashcardsStats.tarjetas_dominadas);
  statisticsTotalCards.textContent = String(flashcardsStats.total_tarjetas);
  const masteryPercentage = flashcardsStats.total_tarjetas
    ? flashcardsStats.tarjetas_dominadas / flashcardsStats.total_tarjetas * 100
    : 0;
  const masteryPercentageElement = document.getElementById("statistics-mastery-percentage");
  if (masteryPercentageElement) {
    masteryPercentageElement.textContent = formatPercentage(masteryPercentage);
  }
  statisticsMasteryFill.style.width = `${masteryPercentage}%`;
  statisticsMasteryMeter.setAttribute("aria-valuenow", String(masteryPercentage));
  statisticsMasteryMeter.setAttribute("aria-valuetext", formatPercentage(masteryPercentage));

  const difficultCards = flashcardsStats.tarjetas_dificiles.slice(0, 3);
  for (const card of difficultCards) {
    const item = document.createElement("li");
    item.className = "statistics-difficult-card";
    const front = document.createElement("span");
    front.className = "statistics-difficult-front";
    const difficulty = card.fallos > 0
      ? `${card.fallos} ${card.fallos === 1 ? "fallo" : "fallos"}`
      : `nivel de dominio ${card.nivel_dominio}`;
    front.textContent = `${card.frente} · ${difficulty}`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary-button statistics-flashcards-link";
    button.textContent = "Ir a Flashcards";
    button.addEventListener("click", () => {
      void openFlashcards();
    });
    item.append(front, button);
    statisticsDifficultCards.append(item);
  }
  statisticsNoDifficultCards.hidden = difficultCards.length > 0;
}

function storyTitle(content) {
  const words = content.trim().split(/\s+/u);
  return words.slice(0, 5).join(" ") + (words.length > 5 ? "…" : "");
}

function renderStoryList() {
  storyList.replaceChildren();
  emptyLibrary.hidden = stories.length > 0;
  const defaultOpenLevel = ["A2", "B1", "B2"].find((level) =>
    stories.some((story) => {
      const storyLevel = ["A2", "B1", "B2"].includes(story.nivel) ? story.nivel : "A2";
      return storyLevel === level;
    }),
  ) ?? "A2";

  for (const level of ["A2", "B1", "B2"]) {
    const levelStories = stories.filter((story) => {
      const storyLevel = ["A2", "B1", "B2"].includes(story.nivel) ? story.nivel : "A2";
      return storyLevel === level;
    });

    const group = document.createElement("section");
    group.className = "story-level-group";
    const expanded = level === defaultOpenLevel;
    const heading = document.createElement("h2");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "story-level-toggle";
    toggle.setAttribute("aria-expanded", String(expanded));
    const panelId = `story-level-list-${level}`;
    toggle.setAttribute("aria-controls", panelId);
    const label = document.createElement("span");
    const storyWord = levelStories.length === 1 ? "historia" : "historias";
    label.textContent = `Nivel ${level} (${levelStories.length} ${storyWord})`;
    const arrow = document.createElement("span");
    arrow.className = "story-level-arrow";
    arrow.setAttribute("aria-hidden", "true");
    toggle.append(label, arrow);
    heading.append(toggle);

    const panel = document.createElement("div");
    panel.id = panelId;
    panel.className = `story-level-panel${expanded ? " is-open" : ""}`;
    panel.setAttribute("aria-hidden", String(!expanded));
    panel.inert = !expanded;
    const panelContent = document.createElement("div");
    panelContent.className = "story-level-panel-content";
    const list = document.createElement("ul");
    list.className = "story-level-list";

    for (const story of levelStories) {
      const item = document.createElement("li");
      item.className = "story-list-item";

      const titleButton = document.createElement("button");
      titleButton.type = "button";
      titleButton.className = "story-title-button";
      titleButton.textContent = storyTitle(story.content);
      titleButton.addEventListener("click", () => openStory(story));
      item.append(titleButton);

      const actions = document.createElement("div");
      actions.className = "story-actions";

      const quizButton = document.createElement("button");
      quizButton.type = "button";
      quizButton.className = "primary-button story-quiz-button";
      quizButton.textContent = "Hacer Quiz";
      quizButton.setAttribute("aria-label", `Hacer Quiz: ${storyTitle(story.content)}`);
      quizButton.addEventListener("click", () => {
        currentStoryText = story.content.trim();
        currentStoryId = story.id ? String(story.id) : null;
        void openQuiz();
      });
      actions.append(quizButton);

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "secondary-button story-delete-button";
      deleteButton.textContent = "Borrar";
      deleteButton.setAttribute("aria-label", `Borrar: ${storyTitle(story.content)}`);
      deleteButton.addEventListener("click", async () => {
        if (!window.confirm(`¿Quieres borrar "${storyTitle(story.content)}"?`)) {
          return;
        }

        deleteButton.disabled = true;
        setStatus("Borrando historia…");
        try {
          await deleteStory(story.id);
          stories = stories.filter(
            (savedStory) => String(savedStory.id) !== String(story.id),
          );
          renderStoryList();
          if (currentStoryId === String(story.id)) {
            currentStoryId = null;
            currentStoryText = "";
            clearStoryProgress();
          }
          setStatus("Historia borrada.");
        } catch (error) {
          deleteButton.disabled = false;
          setStatus(error instanceof Error ? error.message : "No se pudo borrar la historia.", true);
        }
      });
      actions.append(deleteButton);
      item.append(actions);

      if (story.created_at) {
        const date = document.createElement("time");
        date.className = "story-date";
        date.dateTime = story.created_at;
        const parsedDate = new Date(story.created_at);
        date.textContent = Number.isNaN(parsedDate.getTime())
          ? story.created_at
          : parsedDate.toLocaleDateString();
        item.append(date);
      }

      list.append(item);
    }
    if (!levelStories.length) {
      const emptyItem = document.createElement("li");
      emptyItem.className = "story-level-empty";
      emptyItem.textContent = "No hay historias en este nivel.";
      list.append(emptyItem);
    }

    toggle.addEventListener("click", () => {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isExpanded));
      panel.setAttribute("aria-hidden", String(isExpanded));
      panel.inert = isExpanded;
      panel.classList.toggle("is-open", !isExpanded);
    });

    panelContent.append(list);
    panel.append(panelContent);
    group.append(heading, panel);
    storyList.append(group);
  }
}

async function loadStories() {
  try {
    stories = await getStories();
    renderStoryList();
    setStatus("");
    return true;
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "No se pudieron cargar las historias.", true);
    return false;
  }
}

function stripWordPunctuation(value) {
  return value.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

async function lookupWord(wordElement) {
  const word = stripWordPunctuation(wordElement.textContent);
  if (!word) {
    return;
  }

  currentDictionaryWord = word;
  stopDictionaryAudio();
  listenWordButton.textContent = "🔊 Escuchar";
  currentDictionaryWordElement = wordElement;
  currentDictionaryTranslation = "";
  currentDictionaryContextSentence = "";
  currentDictionaryContextTranslation = "";
  wordLookupController?.abort();
  const controller = new AbortController();
  wordLookupController = controller;
  saveDictionaryFlashcardButton.disabled = true;
  saveDictionaryFlashcardButton.textContent = "Guardar en Flashcards";
  listenWordButton.disabled = false;
  dictionaryFeedback.textContent = "";
  modalWord.textContent = word;
  modalTranslation.textContent = "Buscando traducción…";
  dictionaryModal.hidden = false;
  closeDictionaryModalButton.focus();

  try {
    const query = new URLSearchParams({ palabra: word });
    const response = await fetch(`${API_URL}/api/traducir_palabra?${query}`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(await readApiError(response));
    }
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error("El servidor no devolvió un JSON válido.");
    }
    if (
      typeof data?.traduccion !== "string"
      || !data.traduccion.trim()
      || typeof data.oracion_contexto !== "string"
      || !data.oracion_contexto.trim()
      || typeof data.traduccion_contexto !== "string"
      || !data.traduccion_contexto.trim()
    ) {
      throw new Error(
        "Respuesta incompleta: se esperaban traduccion, oracion_contexto y traduccion_contexto.",
      );
    }
    if (!controller.signal.aborted) {
      currentDictionaryTranslation = data.traduccion.trim();
      currentDictionaryContextSentence = data.oracion_contexto.trim();
      currentDictionaryContextTranslation = data.traduccion_contexto.trim();
      modalTranslation.textContent = currentDictionaryTranslation;
      saveDictionaryFlashcardButton.disabled = false;
    }
  } catch (error) {
    if (!controller.signal.aborted) {
      modalTranslation.textContent = error instanceof Error
        ? error.message
        : "No se pudo consultar la palabra.";
      saveDictionaryFlashcardButton.disabled = true;
    }
  }
}

async function saveDictionaryFlashcard() {
  if (
    !currentDictionaryWord
    || !currentDictionaryTranslation
    || !currentDictionaryContextSentence
    || !currentDictionaryContextTranslation
  ) {
    dictionaryFeedback.textContent = "Espera a que se cargue la traducción antes de guardar.";
    return;
  }

  saveDictionaryFlashcardButton.disabled = true;
  saveDictionaryFlashcardButton.textContent = "Guardando…";
  dictionaryFeedback.textContent = "";
  try {
    const response = await fetch(`${API_URL}/api/save_flashcard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        frase_francesa: currentDictionaryContextSentence,
        traduccion_espanola: currentDictionaryContextTranslation,
      }),
    });
    if (!response.ok) {
      throw new Error(await readApiError(response));
    }
    const result = await response.json();
    if (!result?.flashcard) {
      throw new Error("El servidor no confirmó el guardado de la flashcard.");
    }
    saveDictionaryFlashcardButton.textContent = "Guardado";
    dictionaryFeedback.textContent = "Oración guardada en Flashcards.";
  } catch (error) {
    saveDictionaryFlashcardButton.disabled = false;
    saveDictionaryFlashcardButton.textContent = "Guardar en Flashcards";
    const message = error instanceof Error ? error.message : "No se pudo guardar la flashcard.";
    dictionaryFeedback.textContent = message;
    setStatus(message, true);
  }
}

async function playDictionaryWordAudio() {
  if (!currentDictionaryWord) {
    return;
  }

  dictionaryAudioController?.abort();
  stopDictionaryAudio();
  const controller = new AbortController();
  dictionaryAudioController = controller;
  listenWordButton.disabled = true;
  listenWordButton.textContent = "Generando audio…";
  dictionaryFeedback.textContent = "";

  try {
    const audioBlob = await postAudio(currentDictionaryWord, controller.signal);
    if (controller.signal.aborted) {
      return;
    }

    wordAudioUrl = URL.createObjectURL(audioBlob);
    dictionaryAudio = new Audio(wordAudioUrl);
    await dictionaryAudio.play();
    listenWordButton.textContent = "🔊 Reproduciendo…";
    dictionaryAudio.addEventListener("ended", () => {
      stopDictionaryAudio();
      listenWordButton.disabled = false;
      listenWordButton.textContent = "🔊 Escuchar";
    }, { once: true });
  } catch (error) {
    if (!controller.signal.aborted) {
      stopDictionaryAudio();
      dictionaryFeedback.textContent = error instanceof Error
        ? error.message
        : "No se pudo reproducir la palabra.";
      listenWordButton.disabled = false;
      listenWordButton.textContent = "🔊 Escuchar";
    }
  } finally {
    if (dictionaryAudioController === controller) {
      dictionaryAudioController = null;
    }
  }
}

function stopDictionaryAudio() {
  dictionaryAudioController?.abort();
  dictionaryAudioController = null;
  if (dictionaryAudio) {
    dictionaryAudio.pause();
    dictionaryAudio.removeAttribute("src");
    dictionaryAudio.load();
    dictionaryAudio = null;
  }
  if (wordAudioUrl) {
    URL.revokeObjectURL(wordAudioUrl);
    wordAudioUrl = null;
  }
}

function createWordElement(value) {
  const word = document.createElement("span");
  word.className = "word story-word";
  word.textContent = value;
  word.tabIndex = 0;
  word.setAttribute("role", "button");
  word.setAttribute("aria-label", `Abrir opciones para la palabra ${value}`);
  word.title = "Consultar, escuchar o guardar esta palabra.";
  word.addEventListener("click", () => void lookupWord(word));
  word.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      void lookupWord(word);
    }
  });
  return word;
}

function renderFrenchLine(paragraph, text, wordElements) {
  for (const part of text.split(/(\s+)/u)) {
    if (/^\s+$/u.test(part)) {
      paragraph.append(document.createTextNode(part));
    } else {
      const wordSpan = createWordElement(part);
      wordElements.push(wordSpan);
      paragraph.append(wordSpan);
    }
  }
}

async function translateReaderLines(signal) {
  const lines = Array.from(readerLines.querySelectorAll(".reader-line"));
  let hasErrors = false;
  translateButton.disabled = true;
  setStatus("Traduciendo líneas…");
  for (const [index, line] of lines.entries()) {
    if (signal.aborted) {
      break;
    }

    const frenchText = line.dataset.frenchText;
    const translation = line.querySelector(".line-translation");
    try {
      translation.textContent = await translateText(frenchText, signal);
    } catch (error) {
      if (signal.aborted) {
        break;
      }
      hasErrors = true;
      translation.textContent = "No se pudo cargar la traducción.";
      setStatus(error instanceof Error ? error.message : "Falló una traducción.", true);
    }

    if (!signal.aborted && index < lines.length - 1) {
      await new Promise((r) => setTimeout(r, 300));
    }
  }
  if (translationController?.signal === signal) {
    translateButton.disabled = false;
  }
  if (signal.aborted) {
    return;
  }
  if (audioPlayer.paused) {
    setStatus(
      hasErrors
        ? "La lectura está lista, pero algunas traducciones no se pudieron cargar."
        : "Lectura y traducciones listas.",
      hasErrors,
    );
  }
}

function stopCurrentAudio() {
  stopDictionaryAudio();
  audioPlayer.pause();
  stopKaraoke();
  stopKaraoke = () => {};
  currentAudioText = null;
  currentWordBoundaries = [];
  window.wordBoundaries = currentWordBoundaries;
  wordElements = [];
  playButton.setAttribute("aria-label", "Reproducir");
  playButton.setAttribute("aria-pressed", "false");
  playButton.querySelector("span").textContent = "▶";
}

function openStory(story, options = {}) {
  translationController?.abort();
  wordLookupController?.abort();
  translateButton.disabled = false;
  closeDictionaryModal();
  stopCurrentAudio();
  showKaraokeDiagnostic("");
  currentStoryText = story.content.trim();
  currentStoryId = story.id ? String(story.id) : null;
  if (!options.restoring) {
    saveStoryProgress();
  }
  readerTitle.textContent = storyTitle(story.content);
  readerLines.replaceChildren();
  wordElements = [];

  const paragraphs = currentStoryText
    .split(/\r?\n/u)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  for (const text of paragraphs) {
    const line = document.createElement("section");
    line.className = "reader-line";
    line.dataset.frenchText = text;

    const french = document.createElement("p");
    french.className = "line-french";
    renderFrenchLine(french, text, wordElements);

    const translation = document.createElement("p");
    translation.className = "line-translation";
    translation.textContent = "Pulsa «Traducir» para ver la traducción.";
    translation.setAttribute("aria-live", "polite");

    line.append(french, translation);
    readerLines.append(line);
  }

  translationController = new AbortController();
  showScreen("reader");
  setStatus("");
}

function validateQuizQuestions(result) {
  const questions = Array.isArray(result) ? result : result?.preguntas;
  if (!Array.isArray(questions) || questions.length !== 6) {
    throw new Error("El servidor no devolvió exactamente 6 preguntas.");
  }

  return questions.map((question) => {
    if (
      typeof question?.pregunta !== "string"
      || !question.pregunta.trim()
      || !Array.isArray(question.opciones)
      || question.opciones.length !== 4
      || question.opciones.some((option) => typeof option !== "string" || !option.trim())
      || typeof question.respuesta_correcta !== "string"
      || !question.opciones.some((option) => option.trim() === question.respuesta_correcta.trim())
      || typeof question.explicacion !== "string"
      || !question.explicacion.trim()
      || typeof question.tema !== "string"
      || !question.tema.trim()
      || typeof question.oracion_contexto !== "string"
      || !question.oracion_contexto.trim()
      || typeof question.traduccion_contexto !== "string"
      || !question.traduccion_contexto.trim()
    ) {
      throw new Error("El servidor devolvió una pregunta con formato inválido.");
    }

    return {
      pregunta: question.pregunta.trim(),
      opciones: question.opciones.map((option) => option.trim()),
      respuesta_correcta: question.respuesta_correcta.trim(),
      explicacion: question.explicacion.trim(),
      tema: question.tema.trim(),
      oracion_contexto: question.oracion_contexto.trim(),
      traduccion_contexto: question.traduccion_contexto.trim(),
    };
  });
}

async function saveQuizContextFlashcard(question) {
  const response = await fetch(`${API_URL}/api/save_flashcard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      frase_francesa: question.oracion_contexto,
      traduccion_espanola: question.traduccion_contexto,
    }),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  const result = await response.json();
  if (
    typeof result?.flashcard?.frase_francesa !== "string"
    || typeof result.flashcard.traduccion_espanola !== "string"
  ) {
    throw new Error("El servidor no confirmó el guardado de la flashcard.");
  }
}

function renderQuizQuestions(questions) {
  quizQuestions = questions;
  currentQuestionIndex = 0;
  selectedAnswer = null;
  quizCorrectCount = 0;
  quizContextSaved = false;
  quizAttemptSaved = false;
  renderCurrentQuizQuestion();
}

function stopQuizAudio() {
  quizAudioRequestId += 1;
  quizAudioController?.abort();
  quizAudioController = null;
  if (quizAudio) {
    quizAudio.onended = null;
    quizAudio.onerror = null;
    quizAudio.pause();
    quizAudio.removeAttribute("src");
    quizAudio.load();
    quizAudio = null;
  }
  if (quizAudioUrl) {
    URL.revokeObjectURL(quizAudioUrl);
    quizAudioUrl = null;
  }
  if (activeQuizAudioButton) {
    activeQuizAudioButton.disabled = false;
    activeQuizAudioButton.removeAttribute("data-audio-state");
    activeQuizAudioButton.removeAttribute("aria-busy");
    activeQuizAudioButton = null;
  }
}

async function playQuizAudio(text, button) {
  stopQuizAudio();
  const requestId = quizAudioRequestId;
  const controller = new AbortController();
  quizAudioController = controller;
  activeQuizAudioButton = button;
  button.disabled = true;
  button.dataset.audioState = "loading";
  button.setAttribute("aria-busy", "true");

  try {
    const audioBlob = await postAudio(text, controller.signal, false, "-15%");
    if (requestId !== quizAudioRequestId) {
      return;
    }

    quizAudioUrl = URL.createObjectURL(audioBlob);
    quizAudio = new Audio(quizAudioUrl);
    quizAudio.onended = () => {
      if (requestId === quizAudioRequestId) {
        stopQuizAudio();
      }
    };
    quizAudio.onerror = () => {
      if (requestId === quizAudioRequestId) {
        setStatus("No se pudo reproducir el audio del Quiz.", true);
        stopQuizAudio();
      }
    };
    await quizAudio.play();
    if (requestId === quizAudioRequestId) {
      button.dataset.audioState = "playing";
      button.setAttribute("aria-busy", "false");
    }
  } catch (error) {
    if (requestId === quizAudioRequestId) {
      setStatus(error instanceof Error ? error.message : "No se pudo reproducir el audio.", true);
      stopQuizAudio();
    }
  }
}

function renderCurrentQuizQuestion() {
  const question = quizQuestions[currentQuestionIndex];
  if (!question) {
    stopQuizAudio();
    quizQuestionCard.hidden = true;
    quizQuestionProgress.hidden = true;
    quizScore.textContent = `Has acertado ${quizCorrectCount} de ${quizQuestions.length} preguntas.`;
    quizCompletion.hidden = false;
    return;
  }

  quizCompletion.hidden = true;
  quizQuestionCard.hidden = false;
  quizQuestionProgress.hidden = false;
  quizQuestionProgress.textContent = `Pregunta ${currentQuestionIndex + 1} de ${quizQuestions.length}`;
  quizQuestionNumber.textContent = `Pregunta ${currentQuestionIndex + 1}`;
  quizQuestionText.textContent = question.pregunta;
  quizQuestionAudioButton.onclick = () => {
    void playQuizAudio(question.pregunta, quizQuestionAudioButton);
  };
  quizAnswerFeedback.textContent = "";
  quizExplanation.textContent = "";
  quizExplanation.hidden = true;
  quizNextButton.disabled = true;
  quizContextSaved = false;
  quizNextButton.textContent = currentQuestionIndex === quizQuestions.length - 1
    ? "Ver resultados"
    : "Siguiente";
  quizOptions.replaceChildren();
  quizAttemptSaved = false;

  for (const option of question.opciones) {
    const optionRow = document.createElement("div");
    optionRow.className = "quiz-option-row";
    const optionButton = document.createElement("button");
    optionButton.type = "button";
    optionButton.className = "quiz-option";
    optionButton.textContent = option;
    optionButton.addEventListener("click", () => {
      if (selectedAnswer !== null) {
        return;
      }

      selectedAnswer = option;
      const isCorrect = option === question.respuesta_correcta;
      if (isCorrect) {
        quizCorrectCount += 1;
      }

      for (const button of quizOptions.querySelectorAll(".quiz-option")) {
        button.disabled = true;
        if (button.textContent === question.respuesta_correcta) {
          button.classList.add("quiz-option-correct");
        }
      }
      if (!isCorrect) {
        optionButton.classList.add("quiz-option-incorrect");
        quizAnswerFeedback.textContent = `Incorrecto. Respuesta correcta: ${question.respuesta_correcta}`;
        quizExplanation.textContent = question.explicacion;
        quizExplanation.hidden = false;
      } else {
        quizAnswerFeedback.textContent = "¡Bien joué ! ¡Bien hecho!";
      }

      quizNextButton.disabled = false;
    });
    const audioButton = document.createElement("button");
    audioButton.type = "button";
    audioButton.className = "quiz-option-audio quiz-audio-button";
    audioButton.setAttribute("aria-label", `Escuchar opción: ${option}`);
    const audioIcon = document.createElement("span");
    audioIcon.className = "quiz-audio-icon";
    audioIcon.setAttribute("aria-hidden", "true");
    audioIcon.textContent = "🔊";
    audioButton.append(audioIcon);
    audioButton.addEventListener("click", () => {
      void playQuizAudio(option, audioButton);
    });
    optionRow.append(optionButton, audioButton);
    quizOptions.append(optionRow);
  }
}

async function showNextQuizQuestion() {
  if (selectedAnswer === null || quizNextButton.disabled) {
    return;
  }

  const question = quizQuestions[currentQuestionIndex];
  if (!quizAttemptSaved) {
    quizNextButton.disabled = true;
    try {
      await postAttempt(
        "quiz",
        selectedAnswer === question.respuesta_correcta,
        question.tema,
        currentStoryId,
      );
      quizAttemptSaved = true;
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "No se pudo guardar el intento del Quiz.", true);
      quizNextButton.disabled = false;
      quizNextButton.textContent = "Reintentar guardado";
      return;
    }
  }

  if (selectedAnswer !== question.respuesta_correcta && !quizContextSaved) {
    quizNextButton.disabled = true;
    quizNextButton.textContent = "Guardando...";
    try {
      await saveQuizContextFlashcard(question);
      quizContextSaved = true;
      setStatus("Flashcard de contexto guardada.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "No se pudo guardar la flashcard de contexto.",
        true,
      );
      quizNextButton.disabled = false;
      quizNextButton.textContent = "Reintentar guardado";
      return;
    }
  }

  stopQuizAudio();
  currentQuestionIndex += 1;
  selectedAnswer = null;
  renderCurrentQuizQuestion();
}

async function startQuiz(text, level = quizLevelSelect.value) {
  quizRequestController?.abort();
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 120000);
  quizRequestController = controller;
  quizStoryPicker.hidden = true;
  quizQuestionCard.hidden = true;
  quizQuestionProgress.hidden = true;
  quizCompletion.hidden = true;
  quizOptions.replaceChildren();
  quizLoadingMessage.textContent = "Generando preguntas...";
  quizLoading.hidden = false;
  setStatus("");

  try {
    let response;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      response = await fetch(`${API_URL}/api/generar_preguntas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: text, nivel: level }),
        signal: controller.signal,
      });
      if (response.ok) {
        break;
      }
      if (attempt === 0 && [502, 503].includes(response.status)) {
        quizLoadingMessage.textContent = "El servicio está ocupado. Reintentando en 2 segundos...";
        await waitForRetry(controller.signal);
        continue;
      }
      throw new Error(await readApiError(response));
    }

    if (!response || !response.ok) {
      if (!response) {
        throw new Error("No se recibió una respuesta del servidor.");
      }
      throw new Error(await readApiError(response));
    }

    const questions = validateQuizQuestions(await response.json());
    if (controller.signal.aborted) {
      return;
    }
    renderQuizQuestions(questions);
  } catch (error) {
    if (controller.signal.aborted && !timedOut) {
      return;
    }
    const message = timedOut
      ? "La generación tardó más de 2 minutos y se canceló."
      : error instanceof Error
        ? error.message
        : "No se pudieron cargar las preguntas.";
    setStatus(message, true);
  } finally {
    clearTimeout(timeoutId);
    if (quizRequestController === controller) {
      quizRequestController = null;
      quizLoading.hidden = true;
    }
  }
}

async function openQuiz() {
  const flowId = ++quizFlowId;
  stopQuizAudio();
  stopFlashcardAudio();
  quizRequestController?.abort();
  showScreen("quiz");
  quizLoading.hidden = true;
  quizStoryPicker.hidden = true;
  quizQuestionCard.hidden = true;
  quizQuestionProgress.hidden = true;
  quizCompletion.hidden = true;
  quizOptions.replaceChildren();
  setStatus("");

  quizLoadingMessage.textContent = "Cargando historias…";
  quizLoading.hidden = false;
  try {
    stories = await getStories();
    if (flowId !== quizFlowId) {
      return;
    }

    if (!stories.length) {
      setStatus("Agrega una historia en la biblioteca antes de empezar un quiz.", true);
      return;
    }

    quizStorySelect.replaceChildren();
    for (const story of stories) {
      const option = document.createElement("option");
      option.value = String(story.id);
      option.textContent = storyTitle(story.content);
      quizStorySelect.append(option);
    }
    if (stories.some((story) => String(story.id) === currentStoryId)) {
      quizStorySelect.value = currentStoryId;
    }
    quizStoryPicker.hidden = false;
  } catch (error) {
    if (flowId === quizFlowId) {
      setStatus(error instanceof Error ? error.message : "No se pudieron cargar tus historias.", true);
    }
  } finally {
    if (flowId === quizFlowId) {
      quizLoading.hidden = true;
    }
  }
}

function stopFlashcardAudio() {
  if (!flashcardAudioUrl) {
    return;
  }

  audioPlayer.pause();
  audioPlayer.removeAttribute("src");
  audioPlayer.load();
  URL.revokeObjectURL(flashcardAudioUrl);
  flashcardAudioUrl = null;
}

function renderCurrentFlashcard(persistIndex = true) {
  const flashcard = flashcards[currentFlashcardIndex];
  flashcardAttemptSaved = false;
  flashcardAttemptRating = null;
  deleteFlashcardButton.disabled = false;
  flashcardAudioButton.disabled = false;
  flashcardsEmpty.hidden = Boolean(flashcard);
  flashcardPanel.hidden = !flashcard;
  flashcardCount.textContent = flashcard
    ? `Frase ${currentFlashcardIndex + 1} de ${totalTarjetas}`
    : "";
  flashcardFrench.textContent = flashcard?.frase_francesa ?? "";
  flashcardAnswer.value = "";
  flashcardAnswer.disabled = false;
  flashcardAnswerLabel.hidden = false;
  flashcardSubmitButton.disabled = false;
  flashcardSubmitButton.textContent = "Enviar respuesta";
  flashcardSubmitButton.hidden = false;
  flashcardFeedback.textContent = "";
  flashcardFeedback.removeAttribute("data-state");
  answerContainer.textContent = flashcard?.traduccion_espanola ?? "";
  answerContainer.hidden = true;
  showAnswerButton.hidden = !flashcard;
  showAnswerButton.disabled = false;
  flashcardRatingButtons.hidden = true;
  for (const ratingButton of flashcardRatingButtons.querySelectorAll("button")) {
    ratingButton.disabled = false;
  }
  if (persistIndex) {
    saveFlashcardIndex();
  }
}

async function removeCurrentFlashcard() {
  const flashcard = flashcards[currentFlashcardIndex];
  if (!flashcard) {
    return;
  }
  if (!window.confirm("¿Eliminar esta flashcard? Esta acción no se puede deshacer.")) {
    return;
  }

  deleteFlashcardButton.disabled = true;
  try {
    await deleteFlashcard(flashcard.id);
    flashcards.splice(currentFlashcardIndex, 1);
    totalTarjetas = Math.max(0, totalTarjetas - 1);
    if (!flashcards.length) {
      currentFlashcardIndex = 0;
      clearFlashcardIndex();
    } else {
      currentFlashcardIndex = Math.min(currentFlashcardIndex, flashcards.length - 1);
    }
    renderCurrentFlashcard();
    setStatus("Flashcard eliminada.");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "No se pudo eliminar la flashcard.", true);
  } finally {
    deleteFlashcardButton.disabled = false;
  }
}

async function openFlashcards() {
  initializeFlashcardIndex();
  translationController?.abort();
  closeDictionaryModal();
  stopCurrentAudio();
  if (currentAudioUrl) {
    URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = null;
  }
  stopFlashcardAudio();
  audioPlayer.removeAttribute("src");
  audioPlayer.load();
  showScreen("flashcards");
  flashcards = [];
  currentFlashcardIndex = savedFlashcardIndex;
  renderCurrentFlashcard(false);
  setStatus("Cargando flashcards…");

  try {
    let result = null;
    try {
      const response = await fetch(`${API_URL}/api/flashcards`);
      if (response.ok) {
        result = await response.json();
      }
    } catch {
      result = null;
    }

    if (!Array.isArray(result?.flashcards) || !Number.isInteger(result?.total) || result.total < 0) {
      try {
        result = await getFlashcardsWithCount();
      } catch {
        const fallbackCards = await getFlashcards();
        result = { flashcards: fallbackCards, total: fallbackCards.length };
      }
    }
    if (!Array.isArray(result?.flashcards) || !Number.isInteger(result?.total) || result.total < 0) {
      throw new Error("El servidor devolvió datos inválidos de flashcards.");
    }
    flashcards = result.flashcards;
    totalTarjetas = result.total;
    if (!flashcards.length) {
      currentFlashcardIndex = 0;
      savedFlashcardIndex = 0;
      clearFlashcardIndex();
    } else {
      currentFlashcardIndex = savedFlashcardIndex < totalTarjetas
        ? savedFlashcardIndex
        : 0;
    }
    renderCurrentFlashcard();
    setStatus(flashcards.length ? "" : "Guarda frases traducidas desde la biblioteca para estudiar.");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "No se pudieron cargar las flashcards.", true);
  }
}

async function playFlashcardAudio() {
  const flashcard = flashcards[currentFlashcardIndex];
  if (!flashcard) {
    return;
  }

  flashcardAudioButton.disabled = true;
  setStatus("Preparando audio…");
  try {
    const audioBlob = await postAudio(flashcard.frase_francesa, undefined, false, "-10%");
    stopFlashcardAudio();
    flashcardAudioUrl = URL.createObjectURL(
      audioBlob,
    );
    audioPlayer.src = flashcardAudioUrl;
    audioPlayer.playbackRate = 1;
    await audioPlayer.play();
    setStatus("");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "No se pudo reproducir la frase.", true);
  } finally {
    flashcardAudioButton.disabled = false;
  }
}

function closeDictionaryModal() {
  wordLookupController?.abort();
  stopDictionaryAudio();
  dictionaryModal.hidden = true;
  currentDictionaryWordElement?.focus();
  currentDictionaryWordElement = null;
  currentDictionaryWord = "";
  currentDictionaryTranslation = "";
  currentDictionaryContextSentence = "";
  currentDictionaryContextTranslation = "";
}

function setPlayingState(isPlaying) {
  playButton.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproducir");
  playButton.setAttribute("aria-pressed", String(isPlaying));
  playButton.querySelector("span").textContent = isPlaying ? "Ⅱ" : "▶";
}

async function playStory() {
  if (!audioPlayer.paused) {
    audioPlayer.pause();
    setStatus("Reproducción pausada.");
    return;
  }
  if (!currentStoryText) {
    return;
  }

  playButton.disabled = true;
  setStatus(currentAudioText === currentStoryText ? "Reanudando audio…" : "Generando audio…");

  try {
    if (currentAudioUrl && currentAudioText === currentStoryText && !audioPlayer.ended) {
      audioPlayer.playbackRate = Number(speedSelect.value);
    } else {
      let audioBlob;
      let wordBoundaries;
      showKaraokeDiagnostic("");
      try {
        ({ audioBlob, wordBoundaries } = await postAudio(
          currentStoryText,
          undefined,
          true,
          "+0%",
        ));
        karaokeUnavailableForCurrentAudio = false;
        showKaraokeDiagnostic(`Tiempos recibidos: ${wordBoundaries.length}`, "success");
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        showKaraokeDiagnostic(`Error en karaoke: ${detail}`, "error");
        console.warn("Word synchronization is unavailable; loading audio without boundaries.", error);
        audioBlob = await postAudio(currentStoryText, undefined, false, "+0%");
        wordBoundaries = [];
        karaokeUnavailableForCurrentAudio = true;
      }

      stopKaraoke();
      stopKaraoke = () => {};
      if (currentAudioUrl) {
        URL.revokeObjectURL(currentAudioUrl);
      }
      currentAudioUrl = URL.createObjectURL(audioBlob);
      currentAudioText = currentStoryText;
      await loadAudioMetadata(audioPlayer, currentAudioUrl);
      currentWordBoundaries = wordBoundaries;
      window.wordBoundaries = currentWordBoundaries;
      if (wordBoundaries?.length) {
        const lastBoundary = wordBoundaries[wordBoundaries.length - 1];
        const lastBoundaryEnd = lastBoundary.offset + lastBoundary.duration;
        const durationDifference = audioPlayer.duration - lastBoundaryEnd;
        console.log("Karaoke audio duration check", {
          audioDuration: audioPlayer.duration,
          lastBoundaryEnd,
          differenceSeconds: durationDifference,
        });
        if (Math.abs(durationDifference) > 0.5) {
          console.warn("Audio duration differs from the last word boundary by more than 0.5s.");
        }
      }
      if (pendingSavedAudioTime > 0) {
        audioPlayer.currentTime = pendingSavedAudioTime;
        pendingSavedAudioTime = 0;
      } else {
        audioPlayer.currentTime = 0;
      }
      audioPlayer.playbackRate = Number(speedSelect.value);
      try {
        stopKaraoke = startKaraoke(wordElements);
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        showKaraokeDiagnostic(`Error en karaoke: ${detail}`, "error");
        console.warn("Karaoke could not be initialized on this device.", error);
        currentWordBoundaries = [];
        window.wordBoundaries = currentWordBoundaries;
        karaokeUnavailableForCurrentAudio = true;
        for (const wordElement of wordElements) {
          wordElement.classList.remove("word-highlight");
        }
      }
    }

    console.log("Audio a punto de sonar");
    await audioPlayer.play();
    setPlayingState(true);
    setStatus(
      karaokeUnavailableForCurrentAudio
        ? "La sincronización de palabras no está disponible en este dispositivo."
        : "Reproduciendo historia…",
    );
  } catch (error) {
    setPlayingState(false);
    setStatus(error instanceof Error ? error.message : "No se pudo reproducir el audio.", true);
  } finally {
    playButton.disabled = false;
  }
}

openLibraryButton.addEventListener("click", () => {
  stopFlashcardAudio();
  showScreen("library");
  void loadStories();
});
openStatisticsCard.addEventListener("click", () => {
  void openStatistics();
});
openStatisticsCard.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    void openStatistics();
  }
});
backHomeFromStatisticsButton.addEventListener("click", () => {
  clearStoryProgress();
  showScreen("home");
  setStatus("");
});
openFlashcardsButton.addEventListener("click", () => {
  void openFlashcards();
});
openQuizButton.addEventListener("click", () => {
  void openQuiz();
});
quizFromReaderButton.addEventListener("click", () => {
  translationController?.abort();
  stopCurrentAudio();
  void openQuiz();
});
backHomeFromLibraryButton.addEventListener("click", () => {
  stopFlashcardAudio();
  clearStoryProgress();
  showScreen("home");
  setStatus("");
});
backHomeFromFlashcardsButton.addEventListener("click", () => {
  stopFlashcardAudio();
  clearFlashcardIndex();
  showScreen("home");
  setStatus("");
});
function returnHomeFromQuiz() {
  quizFlowId += 1;
  quizRequestController?.abort();
  quizRequestController = null;
  stopQuizAudio();
  clearStoryProgress();
  showScreen("home");
  setStatus("");
}
backHomeFromQuizButton.addEventListener("click", returnHomeFromQuiz);
backHomeFromQuizCompleteButton.addEventListener("click", returnHomeFromQuiz);
quizNextButton.addEventListener("click", showNextQuizQuestion);
startQuizButton.addEventListener("click", () => {
  const story = stories.find((item) => String(item.id) === quizStorySelect.value);
  if (!story) {
    setStatus("Selecciona una historia válida.", true);
    return;
  }

  currentStoryText = story.content.trim();
  currentStoryId = story.id ? String(story.id) : null;
  void startQuiz(currentStoryText, quizLevelSelect.value);
});
addTextButton.addEventListener("click", () => {
  showScreen("add");
  updateStoryWordCount();
  storyText.focus();
});

function leaveReader() {
  translationController?.abort();
  wordLookupController?.abort();
  closeDictionaryModal();
  stopCurrentAudio();
  stopFlashcardAudio();
  clearStoryProgress();
  setStatus("");
}

backHomeFromReaderButton.addEventListener("click", () => {
  leaveReader();
  showScreen("home");
});
backToLibraryButton.addEventListener("click", () => {
  leaveReader();
  showScreen("library");
  void loadStories();
});

cancelAddButton.addEventListener("click", () => {
  showScreen("library");
  setStatus("");
});

function updateStoryWordCount() {
  const wordCount = storyText.value.trim()
    ? storyText.value.trim().split(/\s+/u).length
    : 0;
  const exceedsLimit = wordCount > STORY_WORD_LIMIT;
  storyWordCount.textContent = exceedsLimit
    ? `El límite es de 600 palabras — ${wordCount} / ${STORY_WORD_LIMIT} palabras`
    : `${wordCount} / ${STORY_WORD_LIMIT} palabras`;
  storyWordCount.dataset.state = exceedsLimit ? "error" : "";
  saveButton.disabled = exceedsLimit;
  return exceedsLimit;
}

storyText.addEventListener("input", updateStoryWordCount);

storyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const content = storyText.value.trim();
  const nivel = storyLevel.value;
  if (!content) {
    setStatus("Pega un texto antes de guardarlo.", true);
    storyText.focus();
    return;
  }
  if (updateStoryWordCount()) {
    setStatus("El límite es de 600 palabras", true);
    storyText.focus();
    return;
  }

  saveButton.disabled = true;
  setStatus("Guardando texto…");
  try {
    await saveStory(content, nivel);
    storyText.value = "";
    updateStoryWordCount();
    showScreen("library");
    const refreshed = await loadStories();
    if (refreshed) {
      setStatus("Texto guardado.");
    }
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "No se pudo guardar el texto.", true);
  } finally {
    saveButton.disabled = false;
  }
});

playButton.addEventListener("click", playStory);
flashcardAudioButton.addEventListener("click", playFlashcardAudio);
flashcardNextButton.addEventListener("click", () => {
  advanceFlashcard();
});
deleteFlashcardButton.addEventListener("click", () => {
  void removeCurrentFlashcard();
});
flashcardAnswerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const flashcard = flashcards[currentFlashcardIndex];
  const userAnswer = flashcardAnswer.value.trim();
  if (!flashcard) {
    flashcardFeedback.textContent = "No hay una flashcard seleccionada.";
    flashcardFeedback.dataset.state = "incorrect";
    return;
  }
  if (!userAnswer) {
    flashcardFeedback.textContent = "Escribe tu respuesta en español.";
    flashcardFeedback.dataset.state = "incorrect";
    flashcardAnswer.focus();
    return;
  }

  flashcardSubmitButton.disabled = true;
  flashcardSubmitButton.textContent = "Validando…";
  flashcardFeedback.textContent = "Gemini está revisando tu respuesta…";
  flashcardFeedback.removeAttribute("data-state");
  try {
    const result = await postFlashcardValidation(
      userAnswer,
      flashcard.traduccion_espanola,
      flashcard.frase_francesa,
    );
    if (typeof result?.is_correct !== "boolean" || typeof result?.feedback !== "string") {
      throw new Error("El servidor devolvió una validación inválida.");
    }

    flashcardFeedback.textContent = result.feedback;
    flashcardFeedback.dataset.state = result.is_correct ? "correct" : "incorrect";
    flashcardAnswer.disabled = true;
    flashcardAnswerLabel.hidden = true;
    flashcardSubmitButton.hidden = true;
    flashcardRatingButtons.hidden = false;
  } catch (error) {
    flashcardSubmitButton.disabled = false;
    flashcardSubmitButton.textContent = "Enviar respuesta";
    flashcardFeedback.textContent = error instanceof Error
      ? error.message
      : "No se pudo validar la respuesta.";
    flashcardFeedback.dataset.state = "incorrect";
  }
});

flashcardRatingButtons.addEventListener("click", async (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const rating = Number(target.dataset.rating);
  const flashcard = flashcards[currentFlashcardIndex];
  if (!flashcard || !Number.isInteger(rating) || rating < 1 || rating > 4) {
    return;
  }

  for (const ratingButton of flashcardRatingButtons.querySelectorAll("button")) {
    ratingButton.disabled = true;
  }
  deleteFlashcardButton.disabled = true;
  flashcardAudioButton.disabled = true;
  showAnswerButton.disabled = true;
  flashcardFeedback.textContent = "Guardando el próximo repaso…";
  flashcardFeedback.removeAttribute("data-state");
  try {
    if (!flashcardAttemptSaved || flashcardAttemptRating !== rating) {
      await postAttempt(
        "flashcard",
        rating >= 3,
        flashcard.frase_francesa,
      );
      flashcardAttemptSaved = true;
      flashcardAttemptRating = rating;
    }

    const tipoRespuesta = {
      1: "otra_vez",
      2: "dificil",
      3: "bien",
      4: "facil",
    }[rating];
    const result = await postFlashcardSchedule(flashcard.id, tipoRespuesta);
    if (!Number.isInteger(result?.days_until_review) || result.days_until_review < 0) {
      throw new Error("El servidor devolvió un intervalo de repaso inválido.");
    }

    flashcardFeedback.textContent = result.days_until_review === 0
      ? "La tarjeta vuelve a estar lista para repasar hoy."
      : `Próximo repaso en ${result.days_until_review} día${result.days_until_review === 1 ? "" : "s"}.`;
    flashcardFeedback.dataset.state = "correct";

    setCurrentFlashcardIndex((previousIndex) =>
      flashcards.length
        ? (previousIndex + 1) % flashcards.length
        : 0
    );

    window.setTimeout(() => {
      renderCurrentFlashcard();
      setStatus("");
    }, 1100);
  } catch (error) {
    for (const ratingButton of flashcardRatingButtons.querySelectorAll("button")) {
      ratingButton.disabled = false;
    }
    deleteFlashcardButton.disabled = false;
    flashcardAudioButton.disabled = false;
    showAnswerButton.disabled = false;
    flashcardFeedback.textContent = error instanceof Error
      ? error.message
      : "No se pudo guardar la valoración de la flashcard.";
    flashcardFeedback.dataset.state = "incorrect";
  }
});
showAnswerButton.addEventListener("click", () => {
  const flashcard = flashcards[currentFlashcardIndex];
  if (!flashcard) {
    return;
  }

  answerContainer.textContent = flashcard.traduccion_espanola;
  answerContainer.hidden = false;
  showAnswerButton.hidden = true;
});
saveDictionaryFlashcardButton.addEventListener("click", () => {
  void saveDictionaryFlashcard();
});
listenWordButton.addEventListener("click", () => {
  void playDictionaryWordAudio();
});
translateButton.addEventListener("click", () => {
  translationController?.abort();
  translationController = new AbortController();
  void translateReaderLines(translationController.signal);
});
speedSelect.addEventListener("change", () => {
  audioPlayer.playbackRate = Number(speedSelect.value);
});

closeDictionaryModalButton.addEventListener("click", closeDictionaryModal);
dictionaryModal.addEventListener("click", (event) => {
  if (event.target === dictionaryModal) {
    closeDictionaryModal();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !dictionaryModal.hidden) {
    closeDictionaryModal();
  }
});

audioPlayer.addEventListener("pause", () => {
  if (!audioPlayer.ended) {
    setPlayingState(false);
  }
});

audioPlayer.addEventListener("ended", () => {
  stopKaraoke();
  setPlayingState(false);
  setStatus("Reproducción finalizada.");
});

document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  translationController?.abort();
  closeDictionaryModal();
  stopCurrentAudio();
  stopFlashcardAudio();
  clearStoryProgress();
  clearFlashcardIndex();
  showScreen("home");
  setStatus("");
});

window.addEventListener("scroll", () => {
  if (!readerScreen.hidden) {
    const now = Date.now();
    if (now - lastStoryProgressSave < 5000) {
      return;
    }
    lastStoryProgressSave = now;
    saveStoryProgress();
  }
});

window.addEventListener("beforeunload", () => {
  if (!readerScreen.hidden) {
    saveStoryProgress();
  }
});

readerLines.addEventListener("scroll", () => {
  if (!readerScreen.hidden) {
    const now = Date.now();
    if (now - lastStoryProgressSave < 5000) {
      return;
    }
    lastStoryProgressSave = now;
    saveStoryProgress();
  }
});

audioPlayer.addEventListener("timeupdate", () => {
  if (!readerScreen.hidden && currentStoryId && !audioPlayer.paused) {
    const now = Date.now();
    if (now - lastStoryProgressSave < 5000) {
      return;
    }
    lastStoryProgressSave = now;
    saveStoryProgress();
  }
});

audioPlayer.addEventListener("pause", () => {
  if (!readerScreen.hidden && currentStoryId) {
    saveStoryProgress();
  }
});

async function restoreSavedStory() {
  const savedProgress = getSavedStoryProgress();
  if (!savedProgress?.storyId) {
    showScreen("home");
    setStatus("");
    return;
  }

  try {
    stories = await getStories();
    const story = stories.find((item) => String(item.id) === String(savedProgress.storyId));
    if (!story) {
      clearStoryProgress();
      showScreen("home");
      setStatus("");
      return;
    }

    openStory(story, { restoring: true });
    pendingSavedAudioTime = Number(savedProgress.audioTime);
    if (!Number.isFinite(pendingSavedAudioTime) || pendingSavedAudioTime < 0) {
      pendingSavedAudioTime = 0;
    }
    window.requestAnimationFrame(() => {
      readerLines.scrollTop = Number.isFinite(savedProgress.readerScrollTop)
        ? savedProgress.readerScrollTop
        : 0;
      window.scrollTo({
        top: Number.isFinite(savedProgress.scrollY) ? savedProgress.scrollY : 0,
        behavior: "auto",
      });
    });

    const savedAudioTime = Number(savedProgress.audioTime);
    if (Number.isFinite(savedAudioTime) && savedAudioTime > 0) {
      const restoreAudioTime = () => {
        if (audioPlayer.readyState >= 1) {
          audioPlayer.currentTime = savedAudioTime;
        }
      };
      audioPlayer.addEventListener("loadedmetadata", restoreAudioTime, { once: true });
      // If an audio element is already loaded, apply the saved position now.
      restoreAudioTime();
    }
  } catch {
    clearStoryProgress();
    showScreen("home");
    setStatus("No se pudo restaurar la historia guardada.", true);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initializeFlashcardIndex();
    void restoreSavedStory();
  }, { once: true });
} else {
  initializeFlashcardIndex();
  void restoreSavedStory();
}
