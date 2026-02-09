import api from '@/api/axios'

export const taskService = {
  // Obtener listado
  getAll: async () => {
    const res = await api.get('/tasks')
    return res.data.data || res.data
  },

  // Crear tarea (siempre inicia como pendiente)
  create: async (payload: { name: string; description: string }) => {
    return await api.post('/tasks', {
      name: payload.name,
      description: payload.description,
      is_completed: false
    })
  },

  // Actualizar nombre y descripción (PUT)
  update: async (id: number, payload: any) => {
    return await api.put(`/tasks/${id}`, {
      name: payload.name,
      description: payload.description,
      is_completed: payload.is_completed
    })
  },

  // Cambiar solo el estado (PATCH)
  patchStatus: async (id: number, status: boolean) => {
    return await api.patch(`/tasks/${id}`, { is_completed: status })
  },

  // Eliminar tarea
  delete: async (id: number) => {
    return await api.delete(`/tasks/${id}`)
  }
}