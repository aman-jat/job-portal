/**
 * Redux Hooks
 * Typed hooks for use throughout the app.
 * Use these instead of plain useDispatch and useSelector.
 */
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './store';

// Use these typed hooks in your components
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
