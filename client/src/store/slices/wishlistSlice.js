import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async () => {
  const { data } = await api.get('/wishlist');
  return data.wishlist?.products || [];
});

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (productId) => {
  const { data } = await api.post(`/wishlist/${productId}`);
  return { products: data.wishlist?.products || [], isWishlisted: data.isWishlisted };
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { products: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.products = action.payload;
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        state.products = action.payload.products;
      });
  },
});

export default wishlistSlice.reducer;
