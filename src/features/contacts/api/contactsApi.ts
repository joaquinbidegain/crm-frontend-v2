import { api } from "@/lib/axios"
import type { Contact, ContactCreateInput, ContactUpdateInput } from "@/types/contact"
import type { PaginatedResponse } from "@/types/api"

export const contactsApi = {
  list: (params?: { page?: number; size?: number; search?: string; companyId?: number }) =>
    api.get<PaginatedResponse<Contact>>("/contacts", { params }).then((r) => r.data),

  getById: (id: number) => api.get<Contact>(`/contacts/${id}`).then((r) => r.data),

  create: (body: ContactCreateInput) => api.post<Contact>("/contacts", body).then((r) => r.data),

  update: (id: number, body: ContactUpdateInput) =>
    api.put<Contact>(`/contacts/${id}`, body).then((r) => r.data),

  delete: (id: number) => api.delete(`/contacts/${id}`),
}
