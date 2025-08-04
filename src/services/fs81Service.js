import api from './api';

const fs81Service = {
  // Obtener todos los registros FS-81
  getAll: async (params = {}) => {
    const response = await api.get('/fs81-records', { params });
    return response.data;
  },

  // Crear un nuevo registro FS-81
  create: async (data) => {
    const formData = new FormData();
    
    // Agregar campos básicos
    formData.append('lockout_id', data.lockout_id);
    formData.append('release_reason', data.release_reason);
    formData.append('equipment_condition', data.equipment_condition || 'normal');
    formData.append('notes', data.notes || '');
    formData.append('status', data.status || 'draft');
    
    // Agregar arrays como JSON
    if (data.verification_checklist) {
      formData.append('verification_checklist', JSON.stringify(data.verification_checklist));
    }
    if (data.final_inspection) {
      formData.append('final_inspection', JSON.stringify(data.final_inspection));
    }
    
    // Agregar geolocalización
    if (data.geolocation) {
      formData.append('geolocation', JSON.stringify(data.geolocation));
    }
    
    // Agregar imágenes
    if (data.release_images && data.release_images.length > 0) {
      data.release_images.forEach((image, index) => {
        formData.append(`release_images[${index}]`, image);
      });
    }
    
    const response = await api.post('/fs81-records', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Obtener un registro específico
  getById: async (id) => {
    const response = await api.get(`/fs81-records/${id}`);
    return response.data;
  },

  // Actualizar un registro
  update: async (id, data) => {
    const formData = new FormData();
    
    // Agregar campos básicos
    formData.append('release_reason', data.release_reason);
    formData.append('equipment_condition', data.equipment_condition || 'normal');
    formData.append('notes', data.notes || '');
    formData.append('status', data.status || 'draft');
    
    // Agregar arrays como JSON
    if (data.verification_checklist) {
      formData.append('verification_checklist', JSON.stringify(data.verification_checklist));
    }
    if (data.final_inspection) {
      formData.append('final_inspection', JSON.stringify(data.final_inspection));
    }
    
    // Agregar geolocalización
    if (data.geolocation) {
      formData.append('geolocation', JSON.stringify(data.geolocation));
    }
    
    // Agregar nuevas imágenes
    if (data.new_release_images && data.new_release_images.length > 0) {
      data.new_release_images.forEach((image, index) => {
        formData.append(`release_images[${index}]`, image);
      });
    }
    
    const response = await api.post(`/fs81-records/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Eliminar un registro
  delete: async (id) => {
    const response = await api.delete(`/fs81-records/${id}`);
    return response.data;
  },

  // Exportar PDF
  exportPDF: async (id) => {
    const response = await api.get(`/fs81-records/${id}/pdf`, {
      responseType: 'blob',
    });
    
    // Crear URL para descargar el PDF
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FS-81-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return response.data;
  },

  // Obtener geolocalización actual
  getCurrentLocation: () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocalización no soportada por este navegador'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date().toISOString(),
          });
        },
        (error) => {
          reject(new Error(`Error obteniendo ubicación: ${error.message}`));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  },

  // Validar imágenes
  validateImages: (files) => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const errors = [];

    if (files.length > 10) {
      errors.push('Máximo 10 imágenes permitidas');
    }

    files.forEach((file, index) => {
      if (file.size > maxSize) {
        errors.push(`Imagen ${index + 1}: Tamaño máximo 5MB`);
      }
      if (!allowedTypes.includes(file.type)) {
        errors.push(`Imagen ${index + 1}: Tipo no permitido (solo JPG, PNG, WebP)`);
      }
    });

    return errors;
  },

  // Comprimir imagen
  compressImage: (file, maxWidth = 1920, quality = 0.8) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calcular nuevas dimensiones
        let { width, height } = img;
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        // Dibujar imagen redimensionada
        ctx.drawImage(img, 0, 0, width, height);

        // Convertir a blob
        canvas.toBlob(resolve, file.type, quality);
      };

      img.src = URL.createObjectURL(file);
    });
  },

  // Obtener condiciones de equipo disponibles
  getEquipmentConditions: () => [
    { value: 'normal', label: 'Normal', color: 'green' },
    { value: 'requires_attention', label: 'Requiere Atención', color: 'yellow' },
    { value: 'maintenance_needed', label: 'Necesita Mantenimiento', color: 'red' },
  ],

  // Obtener checklist de verificación por defecto
  getDefaultVerificationChecklist: () => [
    { id: 1, item: 'Verificar que todos los trabajadores han salido del área', checked: false },
    { id: 2, item: 'Confirmar que todas las herramientas han sido retiradas', checked: false },
    { id: 3, item: 'Verificar que no hay materiales sueltos en el equipo', checked: false },
    { id: 4, item: 'Confirmar que todas las protecciones están en su lugar', checked: false },
    { id: 5, item: 'Verificar que el área está limpia y ordenada', checked: false },
  ],

  // Obtener checklist de inspección final por defecto
  getDefaultFinalInspection: () => [
    { id: 1, item: 'Inspección visual del equipo completada', checked: false },
    { id: 2, item: 'Verificación de conexiones eléctricas', checked: false },
    { id: 3, item: 'Prueba de funcionamiento básico', checked: false },
    { id: 4, item: 'Verificación de sistemas de seguridad', checked: false },
    { id: 5, item: 'Documentación actualizada', checked: false },
  ],
};

export default fs81Service;