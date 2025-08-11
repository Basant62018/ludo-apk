import { Alert } from 'react-native';

export interface ApiError {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

export class ErrorHandler {
  static handleApiError(error: ApiError, context: string = 'Operation') {
    console.error(`${context} error:`, error);
    
    if (error.message?.includes('server') || error.message?.includes('starting')) {
      Alert.alert(
        'Server Connection',
        'Having trouble connecting to the server. Please try again in a moment.',
        [{ text: 'OK' }]
      );
    } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
      Alert.alert(
        'Network Error',
        'Please check your internet connection and try again.',
        [{ text: 'OK' }]
      );
    } else if (error.errors && error.errors.length > 0) {
      // Handle validation errors
      const errorMessages = error.errors.map(err => err.message).join('\n');
      Alert.alert('Validation Error', errorMessages);
    } else {
      Alert.alert(`${context} Failed`, error.message || 'An unexpected error occurred');
    }
  }

  static handleNetworkError(error: any, context: string = 'Operation') {
    console.error(`${context} network error:`, error);
    
    if (error.name === 'AbortError') {
      Alert.alert(
        'Request Timeout',
        'The request took too long. The server might be starting up. Please try again.',
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert(
        'Network Error',
        'Please check your internet connection and try again.',
        [{ text: 'OK' }]
      );
    }
  }

  static isServerError(message: string): boolean {
    const serverKeywords = ['server', 'starting', 'timeout', 'vercel', 'connection'];
    return serverKeywords.some(keyword => message.toLowerCase().includes(keyword));
  }

  static getRetryMessage(attempt: number, maxAttempts: number): string {
    if (attempt === 1) {
      return 'Connecting to server. Please wait...';
    } else if (attempt < maxAttempts) {
      return `Retrying... (${attempt}/${maxAttempts})`;
    } else {
      return 'Connection is taking longer than expected. Please try again later.';
    }
  }
}