import api from './httpInterceptor'

// Servicio de autenticación
export const authService = {
  async login(credentials) {
    const response = await api.post('/login', credentials)
    return response.data
  },

  async logout() {
    const response = await api.post('/logout')
    return response.data
  },

  async getProfile() {
    const response = await api.get('/profile')
    return response.data
  },

  async updateProfile(profileData) {
    const response = await api.put('/profile', profileData)
    return response.data
  },

  async updatePassword(passwordData) {
    const response = await api.put('/profile/password', passwordData)
    return response.data
  },

  async refreshToken() {
    const response = await api.post('/refresh')
    return response.data
  }
}