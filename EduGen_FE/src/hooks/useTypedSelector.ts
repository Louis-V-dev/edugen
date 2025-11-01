import { useSelector, type TypedUseSelectorHook } from 'react-redux';
import type { RootState } from '../store';

export const useTypedSelector: TypedUseSelectorHook<RootState> = useSelector;

// Alternative typed selector for better type inference
export const useAppSelector = <T>(selector: (state: RootState) => T): T => {
  return useSelector(selector);
};
