import { useEffect, useState } from 'react';

/**
 * Delays updating the returned value until `delayMs` has elapsed
 * without `value` changing. Useful for search inputs and expensive filters.
 */
export function useDebounce<T>(value: T, delayMs: number = 250): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
