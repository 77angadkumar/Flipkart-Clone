import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "@/lib/types";

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: { ids: [] as string[], items: [] as Product[] },
  reducers: {
    toggleWishlist: (state, action: PayloadAction<Product>) => {
      const product = action.payload;
      const exists = state.ids.includes(product._id);
      state.ids = exists ? state.ids.filter((id) => id !== product._id) : [...state.ids, product._id];
      state.items = exists ? state.items.filter((item) => item._id !== product._id) : [product, ...state.items.filter((item) => item._id !== product._id)];
    },
    removeWishlist: (state, action: PayloadAction<string>) => {
      state.ids = state.ids.filter((id) => id !== action.payload);
      state.items = state.items.filter((item) => item._id !== action.payload);
    }
  }
});

export const { removeWishlist, toggleWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
