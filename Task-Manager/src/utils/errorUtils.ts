import { AxiosError } from "axios";

/**
 * Converts technical error messages into user-friendly messages
 */
export function getUserFriendlyErrorMessage(error: unknown, defaultMessage: string): string {
  // If it's an Axios error with a response
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    
    // Use backend message if it's user-friendly
    if (message && typeof message === 'string') {
      return message;
    }

    // Handle common HTTP status codes
    switch (status) {
      case 400:
        return "Please check your input and try again.";
      case 401:
        return "Invalid email or password.";
      case 403:
        return "You don't have permission to perform this action.";
      case 404:
        return "Service not found. Please try again later.";
      case 409:
        return "An account with this email already exists.";
      case 422:
        return "Please check your input. Some fields may be invalid.";
      case 429:
        return "Too many attempts. Please try again later.";
      case 500:
        return "Server error. Please try again later.";
      case 502:
      case 503:
      case 504:
        return "Service temporarily unavailable. Please try again later.";
      default:
        if (status && status >= 500) {
          return "Server error. Please try again later.";
        }
        return defaultMessage;
    }
  }

  // Handle network errors
  if (error instanceof AxiosError && error.code === 'NETWORK_ERROR') {
    return "Network error. Please check your internet connection.";
  }

  // Handle timeout errors
  if (error instanceof AxiosError && error.code === 'ECONNABORTED') {
    return "Request timeout. Please try again.";
  }

  // Handle generic errors
  if (error instanceof Error) {
    // Don't show technical error messages to users
    const technicalMessages = [
      'fetch',
      'xhr',
      'network',
      'cors',
      'failed to fetch',
      'networkerror'
    ];
    
    const errorMessage = error.message.toLowerCase();
    const isTechnical = technicalMessages.some(tech => errorMessage.includes(tech));
    
    if (isTechnical) {
      return defaultMessage;
    }
    
    return error.message;
  }

  return defaultMessage;
}

/**
 * Specific error messages for different auth operations
 */
export const AUTH_ERROR_MESSAGES = {
  LOGIN_FAILED: "Unable to sign in. Please check your credentials and try again.",
  SIGNUP_FAILED: "Unable to create account. Please try again.",
  NETWORK_ERROR: "Please check your internet connection and try again.",
  SERVER_ERROR: "Server is currently unavailable. Please try again later.",
} as const;
