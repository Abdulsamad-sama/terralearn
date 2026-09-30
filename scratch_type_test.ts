import { betterAuth } from "better-auth";

export const auth = betterAuth({
  databaseHooks: {
    user: {
      update: {
        after: async (user) => {
          console.log(user);
        }
      }
    },
    account: {
      update: {
        after: async (account) => {
          console.log(account);
        }
      }
    }
  }
});
