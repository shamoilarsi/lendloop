import type { FunctionReturnType } from "convex/server";
import type { api } from "@convex/_generated/api";

// What the Convex queries return, named once so components don't each re-derive them.
export type PublicTool = FunctionReturnType<typeof api.tools.listPublic>[number];
export type ListedTool = FunctionReturnType<typeof api.tools.listAll>[number];
export type MyTool = FunctionReturnType<typeof api.tools.listMine>[number];
export type Loan = FunctionReturnType<typeof api.loans.listAll>[number];
export type CurrentUser = FunctionReturnType<typeof api.users.current>;
