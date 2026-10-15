import * as phase1RolesAccess from "./20261014_230157_phase1_roles_access";

export const migrations = [
  {
    up: phase1RolesAccess.up,
    down: phase1RolesAccess.down,
    name: "20261014_230157_phase1_roles_access",
  },
];
