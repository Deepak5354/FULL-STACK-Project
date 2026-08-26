import { useState, useEffect } from 'react';

export function useLoadingSimulation(duration = 800) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  return loading;
}

export function useLocalStorage(key, initialValue) {
  const [stored, setStored] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value) => {
    const val = value instanceof Function ? value(stored) : value;
    setStored(val);
    window.localStorage.setItem(key, JSON.stringify(val));
  };

  return [stored, setValue];
}
