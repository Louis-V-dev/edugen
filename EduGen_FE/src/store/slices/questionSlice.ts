import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Question, QuestionFilters } from '../../types';

interface QuestionState {
  questions: Question[];
  currentQuestion: Question | null;
  filters: QuestionFilters;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
}

const initialState: QuestionState = {
  questions: [],
  currentQuestion: null,
  filters: {},
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 10,
};

const questionSlice = createSlice({
  name: 'questions',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setQuestions: (state, action: PayloadAction<{ questions: Question[]; total: number }>) => {
      state.questions = action.payload.questions;
      state.total = action.payload.total;
      state.isLoading = false;
      state.error = null;
    },
    setCurrentQuestion: (state, action: PayloadAction<Question | null>) => {
      state.currentQuestion = action.payload;
    },
    addQuestion: (state, action: PayloadAction<Question>) => {
      state.questions.unshift(action.payload);
      state.total += 1;
    },
    updateQuestion: (state, action: PayloadAction<Question>) => {
      const index = state.questions.findIndex(q => q.questionId === action.payload.questionId);
      if (index !== -1) {
        state.questions[index] = action.payload;
      }
      if (state.currentQuestion?.questionId === action.payload.questionId) {
        state.currentQuestion = action.payload;
      }
    },
    deleteQuestion: (state, action: PayloadAction<number>) => {
      state.questions = state.questions.filter(q => q.questionId !== action.payload);
      state.total -= 1;
      if (state.currentQuestion?.questionId === action.payload) {
        state.currentQuestion = null;
      }
    },
    setFilters: (state, action: PayloadAction<QuestionFilters>) => {
      state.filters = action.payload;
      state.page = 1; // Reset to first page when filters change
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setQuestions,
  setCurrentQuestion,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  setFilters,
  setPage,
  setError,
  clearError,
} = questionSlice.actions;

export default questionSlice.reducer;
