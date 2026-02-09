<template>
  <v-container>
    <v-card class="pa-4 mb-6" elevation="3" rounded="lg">
      <v-card-title class="text-h5 font-weight-bold color-primary">Nueva Tarea</v-card-title>
      <v-text-field v-model="name" label="Nombre de la tarea" variant="outlined" class="mb-2" />
      <v-textarea v-model="description" label="Descripción" variant="outlined" rows="2" />
      <v-btn color="primary" block size="large" @click="handleCreate" prepend-icon="mdi-plus">
        AGREGAR TAREA
      </v-btn>
    </v-card>

    <v-list v-if="tasks.length > 0" class="bg-transparent">
      <v-list-item v-for="t in tasks" :key="t.id" border class="mb-3 rounded-lg bg-white shadow-sm"
        :style="t.is_completed ? 'border-left: 10px solid #4CAF50 !important' : 'border-left: 10px solid #FB8C00 !important'">
        
        <v-list-item-title :class="{'text-decoration-line-through text-grey': t.is_completed}" class="text-h6 font-weight-bold">
          {{ t.name }}
        </v-list-item-title>
        <v-list-item-subtitle>{{ t.description }}</v-list-item-subtitle>
        
        <template v-slot:append>
          <v-select
            :model-value="t.is_completed ? 'Finalizada' : 'Pendiente'"
            :items="['Pendiente', 'Finalizada']"
            variant="solo"
            density="compact"
            hide-details
            rounded="pill"
            class="status-selector mr-2"
            :bg-color="t.is_completed ? 'green-lighten-4' : 'orange-lighten-4'"
            @update:model-value="(val) => handleStatusChange(t, val)"
          ></v-select>

          <v-btn icon="mdi-pencil" color="info" variant="text" @click="openEditDialog(t)" />
          <v-btn icon="mdi-delete" color="error" variant="text" @click="handleDelete(t.id)" />
        </template>
      </v-list-item>
    </v-list>

    <v-dialog v-model="editDialog" max-width="500px">
      <v-card>
        <v-card-title class="bg-primary text-white">Editar Tarea</v-card-title>
        <v-card-text class="pt-4">
          <v-text-field v-model="editForm.name" label="Nombre" variant="outlined" />
          <v-textarea v-model="editForm.description" label="Descripción" variant="outlined" />
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="editDialog = false">Cancelar</v-btn>
          <v-btn color="primary" variant="elevated" @click="handleUpdate">Guardar Cambios</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { taskService } from '@/services/task.service'

const tasks = ref<any[]>([])
const name = ref('')
const description = ref('')
const editDialog = ref(false)
const editForm = ref({ id: 0, name: '', description: '', is_completed: false })

const load = async () => {
  try {
    const data = await taskService.getAll()
    tasks.value = data
  } catch (e) { console.error('Error al cargar') }
}

const handleCreate = async () => {
  if (!name.value.trim() || !description.value.trim()) return
  try {
    await taskService.create({ name: name.value, description: description.value })
    name.value = ''; description.value = ''
    await load()
  } catch (e) { console.error('Error al crear') }
}

// CAMBIO DE ESTADO (SELECTOR)
const handleStatusChange = async (task: any, newValue: string) => {
  const status = newValue === 'Finalizada'
  try {
    await taskService.patchStatus(task.id, status)
    task.is_completed = status // Actualización reactiva
  } catch (e) { 
    alert('Error al actualizar estado')
    await load() 
  }
}

const openEditDialog = (task: any) => {
  editForm.value = { ...task }
  editDialog.value = true
}

const handleUpdate = async () => {
  try {
    await taskService.update(editForm.value.id, editForm.value)
    editDialog.value = false
    await load()
  } catch (e) { alert('Error al editar') }
}

const handleDelete = async (id: number) => {
  if (!confirm('¿Borrar tarea?')) return
  try {
    await taskService.delete(id)
    await load()
  } catch (e) { console.error('Error al eliminar') }
}

onMounted(load)
</script>

<style scoped>
.status-selector { width: 150px; }
.color-primary { color: #1867C0; }
</style>