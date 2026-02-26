import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Available roles
export const ROLES = {
  EXEC: 'exec',
  PRODUCT: 'product',
  DELIVERY: 'delivery',
}

const useAuthStore = create(
  persist(
    (set, get) => ({
      currentUser: null,
      accessToken: null,

      login: (user, accessToken = null) => set({ currentUser: user, accessToken }),
      
      logout: () => set({ currentUser: null, accessToken: null }),

      // For signup - stores user in users list
      users: [],
      
      addUser: (user) => set((state) => ({ 
        users: [...state.users, { ...user, role: user.role || ROLES.PRODUCT }] 
      })),

      // Update user role
      setUserRole: (role) => set((state) => {
        if (!state.currentUser) return state
        const updatedUser = { ...state.currentUser, role }
        return {
          currentUser: updatedUser,
          users: state.users.map(u => 
            u.id === updatedUser.id ? updatedUser : u
          )
        }
      }),

      // Get current user's role
      getUserRole: () => {
        const user = get().currentUser
        return user?.role || ROLES.PRODUCT
      },

      getUsers: () => {
        // This is accessed via getState() for non-reactive reads
      },
    }),
    {
      name: 'pp_auth',
    }
  )
)

export default useAuthStore
