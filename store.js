import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice.js';

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
});

store.subscribe(() => {
  try {
    localStorage.setItem('little-shop-cart', JSON.stringify(store.getState().cart.items));
  } catch {
    // Storage may be unavailable in some browser contexts.
  }
});