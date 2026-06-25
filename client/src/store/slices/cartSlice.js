import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchCart = createAsyncThunk('cart/fetch', async () => {
  const { data } = await api.get('/cart');
  return data.cart;
});

export const addToCart = createAsyncThunk('cart/add', async ({ productId, quantity = 1 }) => {
  const { data } = await api.post('/cart', { productId, quantity });
  return data.cart;
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ itemId, quantity }) => {
  const { data } = await api.put(`/cart/${itemId}`, { quantity });
  return data.cart;
});

export const removeFromCart = createAsyncThunk('cart/remove', async (itemId) => {
  const { data } = await api.delete(`/cart/${itemId}`);
  return data.cart;
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], savedForLater: [], loading: false },
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload.items || [];
      state.savedForLater = action.payload.savedForLater || [];
    },
    clearCartState: (state) => {
      state.items = [];
      state.savedForLater = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true; })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.items || [];
        state.savedForLater = action.payload?.savedForLater || [];
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
      });
  },
});

export const { setCart, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
