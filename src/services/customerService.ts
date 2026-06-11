import { api } from '@/api/axios'

export const customerService = {
  getCustomers() {
    return api.get('/users')
  },

  getCustomer(id: number) {
    return api.get(`/users/${id}`)
  },

  createCustomer(data: unknown) {
    return api.post('/users', data)
  },
}