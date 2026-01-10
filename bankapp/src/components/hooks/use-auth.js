import { create } from "zustand"
import { persist } from "zustand/middleware"

export const useAuth = create(
  persist(
    (set) => ({
      user: null,
      login: (user) => {
        localStorage.setItem("token", user.token)
        set({ user })
      },
      logout: () => {
        localStorage.removeItem("token")
        set({ user: null })
      },
    }),
    {
      name: "bank-auth-storage",
    }
  )
)
