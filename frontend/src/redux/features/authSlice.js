import { createSlice } from "@reduxjs/toolkit";

const getInitialUserInfo = () => {
  try {
    const stored = localStorage.getItem('userInfo');
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    // Clear corrupted data
    localStorage.removeItem('userInfo');
    return null;
  }
};

const initialState = {
    userInfo: getInitialUserInfo()
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        login: (state, action) => {
            localStorage.setItem('userInfo', JSON.stringify(action.payload))
            state.userInfo = action.payload
        },
        register: (state, action) => {
            localStorage.setItem('userInfo', JSON.stringify(action.payload))
            state.userInfo = action.payload
        },
        logout: (state) => {
            localStorage.removeItem('userInfo')
            state.userInfo = null
        }
    }
})

export const { login, logout, register } = authSlice.actions;

export default authSlice.reducer;