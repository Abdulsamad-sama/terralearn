import { auth, toNextJsHandler } from "@terralearn/auth";

export const { GET, POST } = toNextJsHandler(auth);

