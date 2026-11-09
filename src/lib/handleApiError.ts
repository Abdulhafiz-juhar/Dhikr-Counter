import axios from "axios";

export function handleApiError(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error && error.message) {
      console.log(error.message);
    }

    return "An unexpected error occurred.";
  }

  // Timeout
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "Request timed out. Please try again.";
  }

  // Server responded with an HTTP error
  if (error.response) {
    switch (error.response.status) {
      case 400:
        return "Invalid request.";

      case 401:
        return "Please log in again.";

      case 403:
        return "You don't have permission.";

      case 404:
        return "Resource not found.";

      case 409:
        return "Resource already exists.";

      case 500:
        return "Internal server error.";

      case 503:
        return "Service temporarily unavailable.";

      default:
        return error.response.data?.message || "Request failed.";
    }
  }

  // Request sent but no response received
  if (error.request) {
    return "Network error. Check your internet connection.";
  }

  return error.message || "Something went wrong.";
}
