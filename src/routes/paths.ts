// src/routes/paths.ts

export const paths = {

	// Router/Admin Pages
  account: "/account",
  admin: "/admin",
  launcher: "/",
  login: "/login",

	// Bar Pages
  bar: "/bar",

	recipes: "/recipes",
} as const;

export const api = {
  auth: {
    login: "/api/auth/login",
    logout: "/api/auth/logout",
    status: "/api/auth/status",
		changePassword: "/api/auth/change-password",
  },

  admin: {
    users: "/api/admin/users",
		user: (id: number) => `/api/admin/users/${id}`,
  },

  bar: { list: "/api/bar" },

	recipes: { list: "/api/recipes" }
} as const;
