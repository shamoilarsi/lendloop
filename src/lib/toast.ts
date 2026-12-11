import { notifications } from "@mantine/notifications";
import { ConvexError } from "convex/values";

// Runs a mutation and shows the server's message on failure, so rule violations reach the user.
export async function withToast(action: () => Promise<unknown>, success?: string) {
  try {
    await action();
    if (success) notifications.show({ color: "green", message: success });
    return true;
  } catch (error) {
    const message = error instanceof ConvexError ? String(error.data) : "Something went wrong. Please try again.";
    notifications.show({ color: "red", message });
    return false;
  }
}
