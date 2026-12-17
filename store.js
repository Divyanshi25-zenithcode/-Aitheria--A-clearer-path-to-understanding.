import { findTopicById } from './topics.js';
import { buildPersonalizationProfile } from './personalization.js';

const THEME_KEY = 'aitheria-theme';

function loadSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY) || sessionStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
    sessionStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
}

const initialState = {
  theme: loadSavedTheme(),
  activeRoute: 'student', // 'student' | 'teacher'
  currentStep: 'topic',   // 'topic' | 'checkin' | 'lesson' | 'video' | 'visualizer' | 'quiz' | 'results'
  selectedTopicId: null,
  maxReachedStepIndex: 0,
  searchQuery: '',
  searchState: null,      // null | { type: 'unsupported'|'empty'|'ambiguous', query, suggestions }
  isTransitioning: false,
  errorMessage: null,

  // Student session progress (in-memory only for demo)
  diagnosticAnswers: {},
  quickCheckAnswers: {},
  quizIndex: 0,
  quizResponses: {},      // { [questionId]: { selectedIndex?, text?, isCorrect, partialCredit?, feedbackText, criteriaResults? } }
  helpfulRating: null,    // 'yes' | 'somewhat' | 'no' | null
  teacherSelectedTopicId: 'linear-regression',
};

class Store {
  constructor(init) {
    this.state = { ...init };
    this.listeners = new Set();
    document.documentElement.setAttribute('data-theme', this.state.theme);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      fn(this.state);
    }
  }

  setState(patch) {
    this.state = { ...this.state, ...patch };
    this.notify();
  }

  toggleTheme() {
    const next = this.state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    saveTheme(next);
    this.setState({ theme: next });
  }

  setRoute(route) {
    this.setState({ activeRoute: route, errorMessage: null });
  }

  selectTopic(topicId) {
    const topic = findTopicById(topicId);
    if (!topic) {
      this.setState({
        errorMessage: 'That topic could not be loaded. Please choose one of the demo topics below.',
      });
      return;
    }

    this.setState({
      activeRoute: 'student',
      selectedTopicId: topic.id,
      currentStep: 'checkin',
      maxReachedStepIndex: 1,
      searchState: null,
      errorMessage: null,
      diagnosticAnswers: {},
      quickCheckAnswers: {},
      quizIndex: 0,
      quizResponses: {},
      helpfulRating: null,
      teacherSelectedTopicId: topic.id,
    });
  }

  goToStep(stepId, stepIndex) {
    this.setState({
      activeRoute: 'student',
      currentStep: stepId,
      maxReachedStepIndex: Math.max(this.state.maxReachedStepIndex, stepIndex),
      errorMessage: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  resetToTopicHome() {
    this.setState({
      activeRoute: 'student',
      currentStep: 'topic',
      selectedTopicId: null,
      maxReachedStepIndex: 0,
      searchState: null,
      errorMessage: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getPersonalization() {
    const topic = findTopicById(this.state.selectedTopicId);
    if (!topic) return { level: 'intermediate', misconceptions: [], summaryNotes: [] };
    return buildPersonalizationProfile(topic, this.state.diagnosticAnswers);
  }
}

export const store = new Store(initialState);
