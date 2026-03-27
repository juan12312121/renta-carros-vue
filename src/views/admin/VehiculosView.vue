<script setup lang="ts">
import { ref, onMounted } from "vue";
import AdminSidebar from "../../components/AdminSidebar.vue";
import BaseModal from "../../components/BaseModal.vue";
import {
  Search,
  Plus,
  CarFront,
  Edit2,
  Trash2,
  Download,
  Upload,
} from "lucide-vue-next";
import { vehiculoService } from "../../services/vehiculoService";
import { adminService } from "../../services/dataService";
import { getVehicleStatusClass } from "../../utils/formatters";
import type { Vehiculo, Usuario } from "../../models";
import { useTheme } from "../../composables/useTheme";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { getImageUrl } from "../../utils/imageUrl";

useTheme();
const showModal = ref(false);
const editMode = ref(false);
const currentId = ref<number | null>(null);
const vehiculos = ref<Vehiculo[]>([]);
const loading = ref(false);
const error = ref("");
const searchQuery = ref("");
const owners = ref<Usuario[]>([]);


const form = ref({
  marca: "",
  modelo: "",
  ano: new Date().getFullYear(),
  placa: "",
  tarifa_diaria: "",
  color: "",
  transmision: "automatica",
  tipo_combustible: "gasolina",
  numero_asientos: 5,
  kilometraje_actual: 0,
  estado: "disponible",
  propietario: "",
  foto_principal: null as File | null,
});

const fotoPreview = ref<string | null>(null);

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    form.value.foto_principal = target.files[0];
    fotoPreview.value = URL.createObjectURL(target.files[0]);
  }
}

async function fetchOwners() {
  try {
    const [admins, choferes] = await Promise.all([
      adminService.listarUsuarios({ role: "admin" }),
      adminService.listarUsuarios({ role: "chofer" }),
    ]);
    owners.value = [...admins, ...choferes];
  } catch (e) {
    console.error("Error fetching owners:", e);
  }
}

async function fetchVehiculos() {
  loading.value = true;
  error.value = "";
  try {
    vehiculos.value = await vehiculoService.listarAdmin(searchQuery.value);
  } catch (e: any) {
    error.value = e.response?.data?.error ?? "Error al cargar vehículos.";
  } finally {
    loading.value = false;
  }
}

async function guardarVehiculo() {
  try {
    const formData = new FormData();
    Object.keys(form.value).forEach((key) => {
      const val = (form.value as any)[key];
      if (val !== null && val !== undefined && val !== "") {
        formData.append(key, val);
      }
    });

    if (editMode.value && currentId.value) {
      await vehiculoService.actualizarAdmin(currentId.value, formData);
    } else {
      await vehiculoService.crearAdmin(formData);
    }
    
    showModal.value = false;
    fotoPreview.value = null;
    fetchVehiculos();
  } catch (e: any) {
    error.value = JSON.stringify(e.response?.data ?? "Error al guardar vehículo.");
  }
}

function abrirParaCrear() {
  editMode.value = false;
  currentId.value = null;
  form.value = {
    marca: "",
    modelo: "",
    ano: new Date().getFullYear(),
    placa: "",
    tarifa_diaria: "",
    color: "",
    transmision: "automatica",
    tipo_combustible: "gasolina",
    numero_asientos: 5,
    kilometraje_actual: 0,
    estado: "disponible",
    propietario: "",
    foto_principal: null,
  };
  fotoPreview.value = null;
  showModal.value = true;
}

function abrirParaEditar(v: any) {
  editMode.value = true;
  currentId.value = v.id;
  form.value = {
    marca: v.marca,
    modelo: v.modelo,
    ano: v.ano,
    placa: v.placa,
    tarifa_diaria: v.tarifa_diaria,
    color: v.color || "",
    transmision: v.transmision || "automatica",
    tipo_combustible: v.tipo_combustible || "gasolina",
    numero_asientos: v.numero_asientos || 5,
    kilometraje_actual: v.kilometraje_actual || 0,
    estado: v.estado || "disponible",
    propietario: typeof v.propietario === 'object' && v.propietario !== null ? v.propietario.id : v.propietario || "",
    foto_principal: null,
  };
  fotoPreview.value = v.foto_principal ? getImageUrl(v.foto_principal) : null;
  showModal.value = true;
}

async function eliminarVehiculo(id: number) {
  if (!confirm("¿Eliminar este vehículo?")) return;
  await vehiculoService.eliminarAdmin(id);
  fetchVehiculos();
}

function onSearch() {
  fetchVehiculos();
}

onMounted(() => {
  fetchVehiculos();
  fetchOwners();
});



function exportToPDF() {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("Reporte de Flota - Rent-A-Car", 14, 20);

  doc.setFontSize(10);
  doc.text(`Fecha de generación: ${new Date().toLocaleString()}`, 14, 28);

  const tableData = vehiculos.value.map((v) => [
    v.id,
    `${v.marca} ${v.modelo}`,
    v.placa,
    v.ano,
    v.estado.toUpperCase(),
    v.numero_asientos,
    `$${Number(v.tarifa_diaria).toFixed(2)}`,
  ]);

  autoTable(doc, {
    startY: 35,
    head: [["ID", "Vehículo", "Placa", "Año", "Estado", "Asientos", "Tarifa"]],
    body: tableData,
    headStyles: { fillColor: [79, 70, 229] },
  });

  doc.save(`reporte-vehiculos-${new Date().toISOString().split("T")[0]}.pdf`);
}
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Gestión de Vehículos</h1>
          <p class="subtitle">Administra tu flota, estados y tarifas</p>
        </div>
        <div class="quick-actions">
          <button class="btn-primary" @click="abrirParaCrear()">
            <Plus :size="18" style="margin-right: 0.5rem" /> Añadir Vehículo
          </button>
        </div>
      </header>

      <div v-if="error" class="api-error">{{ error }}</div>

      <div class="glass-panel table-container">
        <div class="table-toolbar">
          <div class="search-box">
            <Search :size="18" class="search-icon" />
            <input
              v-model="searchQuery"
              @input="onSearch"
              type="text"
              placeholder="Buscar por marca, modelo o placa..."
            />
          </div>
          <div class="filter-actions">
            <button
              class="btn-outline"
              @click="exportToPDF"
              :disabled="vehiculos.length === 0"
            >
              <Download :size="18" style="margin-right: 0.5rem" /> Exportar PDF
            </button>
          </div>
        </div>

        <div class="table-wrapper">
          <div v-if="loading" class="loading-state">Cargando vehículos...</div>
          <table v-else class="premium-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Vehículo</th>
                <th>Placa</th>
                <th>Propietario</th>
                <th>Tarifa / Día</th>
                <th>Estado</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="v in vehiculos" :key="v.id">
                <td class="id-col">#{{ v.id }}</td>
                <td>
                  <div class="vehicle-info">
                    <div class="vehicle-avatar">
                      <img
                        v-if="v.foto_principal"
                        :src="getImageUrl(v.foto_principal)"
                        :alt="v.modelo"
                        class="v-img"
                      />
                      <CarFront v-else :size="20" />
                    </div>
                    <div>
                      <span class="v-brand">{{ v.marca }}</span>
                      <span class="v-model">{{ v.modelo }} ({{ v.ano }})</span>
                    </div>
                  </div>
                </td>
                <td class="mono">{{ v.placa }}</td>
                <td>
                  <div class="owner-pill">
                    {{ v.propietario_nombre || "Empresa" }}
                  </div>
                </td>
                <td class="mono">${{ Number(v.tarifa_diaria).toFixed(2) }}</td>
                <td>
                  <span :class="['status-badge', getVehicleStatusClass(v.estado)]">{{
                    v.estado
                  }}</span>
                </td>
                <td class="actions-col text-right">
                  <button class="action-btn" @click="abrirParaEditar(v)"><Edit2 :size="15" /></button>
                  <button
                    class="action-btn danger"
                    @click="eliminarVehiculo(v.id)"
                  >
                    <Trash2 :size="15" />
                  </button>
                </td>
              </tr>
              <tr v-if="vehiculos.length === 0 && !loading">
                <td colspan="6" class="empty-row">
                  No hay vehículos registrados.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal Crear/Editar Vehículo -->
      <BaseModal
        :show="showModal"
        :title="editMode ? 'Editar Vehículo' : 'Registrar Vehículo'"
        @close="showModal = false"
      >
          <form class="premium-form" @submit.prevent="guardarVehiculo">
            <div class="form-row">
              <div class="form-group">
                <label>Marca</label>
                <input
                  v-model="form.marca"
                  type="text"
                  placeholder="Toyota"
                  required
                />
              </div>
              <div class="form-group">
                <label>Modelo</label>
                <input
                  v-model="form.modelo"
                  type="text"
                  placeholder="Corolla"
                  required
                />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Año</label>
                <input v-model.number="form.ano" type="number" required />
              </div>
              <div class="form-group">
                <label>Placa</label>
                <input
                  v-model="form.placa"
                  type="text"
                  placeholder="ABC-1234"
                  required
                />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Color</label>
                <input v-model="form.color" type="text" placeholder="Blanco" />
              </div>
              <div class="form-group">
                <label>Asientos</label>
                <input v-model.number="form.numero_asientos" type="number" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Kilometraje Actual</label>
                <input v-model.number="form.kilometraje_actual" type="number" placeholder="Ej: 15000" min="0" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Transmisión</label>
                <select v-model="form.transmision" class="premium-select">
                  <option value="automatica">Automática</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
              <div class="form-group">
                <label>Combustible</label>
                <select v-model="form.tipo_combustible" class="premium-select">
                  <option value="gasolina">Gasolina</option>
                  <option value="diesel">Diésel</option>
                  <option value="electrico">Eléctrico</option>
                  <option value="hibrido">Híbrido</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Tarifa Diaria ($)</label>
                <input
                  v-model="form.tarifa_diaria"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                />
              </div>
              <div class="form-group">
                <label>Propietario</label>
                <select
                  v-model="form.propietario"
                  class="premium-select"
                  required
                >
                  <option value="" disabled>Seleccionar propietario...</option>
                  <option v-for="o in owners" :key="o.id" :value="o.id">
                    {{ o.nombre }} {{ o.apellido }} ({{ o.role }})
                  </option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Foto Principal</label>
              <div class="upload-area">
                <input
                  type="file"
                  accept="image/*"
                  @change="handleFileChange"
                  id="foto_input"
                  style="display: none"
                />
                <label for="foto_input" class="upload-label">
                  <div v-if="fotoPreview" class="preview-wrap">
                    <img :src="fotoPreview" class="img-prev" />
                    <span class="change-txt">Cambiar imagen</span>
                  </div>
                  <div v-else class="upload-placeholder">
                    <Upload :size="20" />
                    <span>Click para subir imagen</span>
                  </div>
                </label>
              </div>
            </div>

            <div class="modal-actions">
              <button
                type="button"
                class="btn-outline"
                @click="showModal = false"
              >
                Cancelar
              </button>
              <button type="submit" class="btn-primary">
                {{ editMode ? 'Guardar Cambios' : 'Guardar Vehículo' }}
              </button>
            </div>
          </form>
      </BaseModal>
    </main>
  </div>
</template>

<style scoped>
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}
.subtitle {
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
.api-error {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #ef4444;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  margin-bottom: 1rem;
  font-size: 0.85rem;
}
.loading-state {
  padding: 3rem;
  text-align: center;
  color: var(--text-muted);
}
.empty-row {
  text-align: center;
  color: var(--text-muted);
  padding: 2rem;
}
.btn-primary:hover {
  transform: translateY(-2px);
}
.table-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  gap: 1rem;
  flex-wrap: wrap;
}
.search-box {
  position: relative;
  flex: 1;
  max-width: 380px;
}
.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}
.search-box input {
  width: 100%;
  box-sizing: border-box;
  background: rgba(0, 0, 0, 0.1);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 0.7rem 1rem 0.7rem 2.8rem;
  border-radius: 10px;
  outline: none;
  font-family: inherit;
  transition: all 0.2s;
}
.search-box input:focus {
  border-color: var(--accent-primary);
}
[data-theme="light"] .search-box input {
  background: rgba(255, 255, 255, 0.5);
}
.filter-actions {
  display: flex;
  gap: 0.5rem;
}
.table-wrapper {
  overflow-x: auto;
}
.premium-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}
.premium-table th {
  padding: 1rem 1.5rem;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--border-color);
}
.premium-table td {
  padding: 1rem 1.5rem;
  vertical-align: middle;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
}
[data-theme="light"] .premium-table td {
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}
.premium-table tbody tr:hover td {
  background: rgba(99, 102, 241, 0.03);
}
.id-col {
  color: var(--text-muted);
  font-family: monospace;
}
.mono {
  font-family: monospace;
}
.vehicle-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.vehicle-avatar {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(99, 102, 241, 0.1);
  color: var(--accent-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.v-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.v-brand {
  display: block;
  font-weight: 600;
  color: var(--text-primary);
}
.v-model {
  display: block;
  font-size: 0.8rem;
  color: var(--text-secondary);
}
.status-badge {
  display: inline-flex;
  padding: 0.25rem 0.6rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: capitalize;
}
.text-right {
  text-align: right;
}
.actions-col {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
.action-btn {
  background: transparent;
  border: 1px solid transparent;
  color: var(--text-secondary);
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.owner-pill {
  font-size: 0.75rem;
  color: var(--text-secondary);
  background: rgba(255, 255, 255, 0.05);
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
  display: inline-block;
}
[data-theme="light"] .owner-pill {
  background: rgba(0, 0, 0, 0.05);
}
.action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}
.action-btn.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

/* Vehicle Table Info */
.vehicle-info { display: flex; align-items: center; gap: 0.85rem; }
.vehicle-avatar { width: 44px; height: 32px; border-radius: 6px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid var(--border-color); }
.v-img { width: 100%; height: 100%; object-fit: cover; }
.v-brand { display: block; font-size: 0.9rem; font-weight: 700; color: var(--text-primary); margin-bottom: 1px; }
.v-model { display: block; font-size: 0.75rem; color: var(--text-secondary); }

/* Upload Area & Overlap Fix */
.upload-area { margin-bottom: 0.5rem; width: 100%; }
.upload-label { cursor: pointer; display: block; width: 100%; }
.upload-placeholder { border: 2px dashed var(--border-color); border-radius: 12px; height: 120px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem; color: var(--text-muted); transition: all 0.2s; background: rgba(0,0,0,0.1); }
[data-theme="light"] .upload-placeholder { background: rgba(0,0,0,0.02); }
.upload-placeholder:hover { border-color: #6366f1; color: var(--text-primary); background: rgba(99, 102, 241, 0.05); }

.preview-wrap { position: relative; border-radius: 12px; overflow: hidden; width: 100%; max-height: 200px; border: 1px solid #6366f1; background: #000; display: flex; align-items: center; justify-content: center; aspect-ratio: 16/9; }
.img-prev { max-width: 100%; max-height: 100%; object-fit: contain; }
.change-txt { position: absolute; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; color: white; opacity: 0; transition: opacity 0.2s; font-size: 0.8rem; font-weight: 600; }
.preview-wrap:hover .change-txt { opacity: 1; }

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.modal-content {
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 2rem;
  border-radius: 20px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}
.modal-header h2 {
  font-size: 1.4rem;
  margin: 0;
}
.close-btn {
  background: transparent;
  border: none;
  font-size: 1.8rem;
  color: var(--text-muted);
  cursor: pointer;
}
.premium-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.form-row {
  display: flex;
  gap: 1rem;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  flex: 1;
}
.form-group label {
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--text-secondary);
}
.premium-form input,
.premium-select {
  background: rgba(0, 0, 0, 0.1);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 0.75rem 1rem;
  border-radius: 10px;
  outline: none;
  font-family: inherit;
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.2s;
}
[data-theme="light"] .premium-form input,
[data-theme="light"] .premium-select {
  background: rgba(255, 255, 255, 0.5);
}
.premium-form input:focus,
.premium-select:focus {
  border-color: var(--accent-primary);
}
.premium-select option {
  background: var(--bg-surface);
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 0.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border-color);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
