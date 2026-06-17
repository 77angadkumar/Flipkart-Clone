import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { CartItem, Product } from "@/lib/types";

type CartState = { items: CartItem[]; coupon?: string };
const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{ product: Product; quantity?: number }>) => {
      const item = state.items.find((line) => line.product._id === action.payload.product._id);
      if (item) item.quantity += action.payload.quantity || 1;
      else state.items.push({ product: action.payload.product, quantity: action.payload.quantity || 1 });
    },
    updateQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      state.items = action.payload.quantity <= 0
        ? state.items.filter((line) => line.product._id !== action.payload.productId)
        : state.items.map((line) => (line.product._id === action.payload.productId ? { ...line, quantity: action.payload.quantity } : line));
    },
    applyCoupon: (state, action: PayloadAction<string>) => {
      state.coupon = action.payload.toUpperCase();
    },
    clearCart: (state) => {
      state.items = [];
      state.coupon = undefined;
    }
  }
});

export const { addToCart, updateQuantity, applyCoupon, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
