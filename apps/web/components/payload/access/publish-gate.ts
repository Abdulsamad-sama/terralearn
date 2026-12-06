import { APIError, type CollectionBeforeChangeHook } from "payload";
import { canRequest } from "@/components/payload/access/role-access";

export function publishGate(resourceSlug: string): CollectionBeforeChangeHook {
  return async ({ data, req }) => {
    if (data._status === "published" && !(await canRequest(req, resourceSlug, "publish"))) {
      throw new APIError("You do not have permission to publish this resource.", 403);
    }
    return data;
  };
}
