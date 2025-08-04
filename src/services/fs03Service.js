import api from './api';

const fs03Service = {
  // Obtener todos los registros FS-03
  getAll: async (params = {}) => {
    const response = await api.get('/fs03-records', { params });
    return response.data;
  },

  // Crear un nuevo registro FS-03
  create: async (data) => {
    const formData = new FormData();
    
    // Agregar campos básicos
    formData.append('lockout_id', data.lockout_id);
    formData.append('work_description', data.work_description);
    formData.append('notes', data.notes || '');
    formData.append('status', data.status || 'draft');
    
    // Agregar arrays como JSON
    if (data.safety_measures) {
      formData.append('safety_measures', JSON.stringify(data.safety_measures));
    }
    if (data.energy_sources) {
      formData.append('energy_sources', JSON.stringify(data.energy_sources));
    }
    if (data.isolation_points) {
      formData.append('isolation_points', JSON.stringify(data.isolation_points));
    }
    if (data.verification_steps) {
      formData.append('verification_steps', JSON.stringify(data.verification_steps));
    }
    
    // Agregar geolocalización
    if (data.geolocation) {
      formData.append('geolocation', JSON.stringify(data.geolocation));
    }
    
    // Agregar imágenes
    if (data.inspection_images && data.inspection_images.length > 0) {
      data.inspection_images.forEach((image, index) => {
        formData.append(`inspection_images[${index}]`, image);
      });
    }
    
    const response = await api.post('/fs03-records', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Obtener un registro específico
  getById: async (id) => {
    const response = await api.get(`/fs03-records/${id}`);
    return response.data;
  },

  // Actualizar un registro
  update: async (id, data) => {
    const formData = new FormData();
    
    // Agregar campos básicos
    formData.append('work_description', data.work_description);
    formData.append('notes', data.notes || '');
    formData.append('status', data.status || 'draft');
    
    // Agregar arrays como JSON
    if (data.safety_measures) {
      formData.append('safety_measures', JSON.stringify(data.safety_measures));
    }
    if (data.energy_sources) {
      formData.append('energy_sources', JSON.stringify(data.energy_sources));
    }
    if (data.isolation_points) {
      formData.append('isolation_points', JSON.stringify(data.isolation_points));
    }
    if (data.verification_steps) {
      formData.append('verification_steps', JSON.stringify(data.verification_steps));
    }
    
    // Agregar geolocalización
    if (data.geolocation) {
      formData.append('geolocation', JSON.stringify(data.geolocation));
    }
    
    // Agregar nuevas imágenes
    if (data.new_inspection_images && data.new_inspection_images.length > 0) {
      data.new_inspection_images.forEach((image, index) => {
        formData.append(`inspection_images[${index}]`, image);
      });
    }
    
    const response = await api.post(`/fs03-records/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Eliminar un registro
  delete: async (id) => {
    const response = await api.delete(`/fs03-records/${id}`);
    return response.data;
  },

  // Generar PDF
  generatePDF: async (id) => {
    const response = await api.get(`/fs03-records/${id}/pdf`, {
      responseType: 'blob',
    });
    
    // Crear URL para descargar el PDF
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FS-03-${id}.pdf`);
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
};

export default fs03Service;