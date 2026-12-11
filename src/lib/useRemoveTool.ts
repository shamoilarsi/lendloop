import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { withToast } from "./toast";

// Owners remove their listings from My listings; admins remove any from All tools. Same confirm, same toast.
export function useRemoveTool() {
  const removeTool = useMutation(api.tools.remove);
  return (tool: { _id: Id<"tools">; name: string }) => {
    if (confirm(`Remove "${tool.name}" from LendLoop?`)) withToast(() => removeTool({ toolId: tool._id }), "Listing removed");
  };
}
