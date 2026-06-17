import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "@/lib/types";

const recentSlice = createSlice({
  name: "recent",
  initialState: { items: [] as Product[] },
  reducers: {
    rememberProduct: (state, action: PayloadAction<Product>) => {
      state.items = [action.payload, ...state.items.filter((item) => item._id !== action.payload._id)].slice(0, 8);
    }
  }
});

export const { rememberProduct } = recentSlice.actions;
export default recentSlice.reducer;
