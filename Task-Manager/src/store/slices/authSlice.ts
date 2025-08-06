import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../services/apiClient";
import {
  getUserFriendlyErrorMessage,
  AUTH_ERROR_MESSAGES,
} from "../../utils/errorUtils";

// Utility function to decode JWT token and extract user info
const getUserFromToken = (
  token: string
): { email: string; id: string } | null => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const payload = JSON.parse(jsonPayload);

    // Extract user info from token payload
    if (payload.email && payload.sub) {
      return {
        email: payload.email,
        id: payload.sub.toString(),
      };
    }
    return null;
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
};

interface AuthState {
  token: string | null;
  user: {
    email: string;
    id: string; // Assuming user ID is stored
  } | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  token: localStorage.getItem("token"),
  user: (() => {
    const token = localStorage.getItem("token");
    if (token) {
      return getUserFromToken(token);
    }
    return null;
  })(),
  loading: false,
  error: null,
  isAuthenticated: !!localStorage.getItem("token"),
}; // Async thunk for login
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (
    { email, password }: { email: string; password: string },
    thunkAPI
  ) => {
    try {
      const response = await apiClient.post("/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      // Save token to localStorage
      localStorage.setItem("token", token);

      // If API doesn't return user object, extract it from token
      const userInfo = user || getUserFromToken(token);

      if (userInfo) {
        localStorage.setItem("userInfo", JSON.stringify(userInfo));
      }

      return { token, user: userInfo };
    } catch (error) {
      const errorMessage = getUserFriendlyErrorMessage(
        error,
        AUTH_ERROR_MESSAGES.LOGIN_FAILED
      );
      return thunkAPI.rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for signup
export const signupUser = createAsyncThunk(
  "auth/signupUser",
  async (
    { email, password }: { email: string; password: string },
    thunkAPI
  ) => {
    try {
      const response = await apiClient.post("/signup", {
        email,
        password,
      });

      // Signup doesn't return token, just return success message
      return {
        message: response.data.message || "Signup successful. Please login.",
        user: response.data.user || { email },
      };
    } catch (error) {
      const errorMessage = getUserFriendlyErrorMessage(
        error,
        AUTH_ERROR_MESSAGES.SIGNUP_FAILED
      );
      return thunkAPI.rejectWithValue(errorMessage);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem("token");
      localStorage.removeItem("userInfo");
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login cases
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
        state.isAuthenticated = false;
      })
      // Signup cases
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state) => {
        state.loading = false;

        // Signup doesn't return token, so don't authenticate user
        // User needs to login separately after signup
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
        state.isAuthenticated = false;
      });
  },
});

export const { logout, clearError } = authSlice.actions;



export default authSlice.reducer;
