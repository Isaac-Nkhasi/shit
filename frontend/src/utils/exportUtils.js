// frontend/src/utils/exportUtils.js

/**
 * Download blob as file
 */
export const downloadBlob = (blob, filename) => {
  // Create a link element
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  
  // Append to the document
  document.body.appendChild(link);
  
  // Trigger download
  link.click();
  
  // Clean up
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Handle export response and trigger download
 */
export const handleExport = async (exportFunction, params = {}, filename = 'export') => {
  try {
    const response = await exportFunction(params);
    
    // Get filename from content-disposition header or use default
    const contentDisposition = response.headers['content-disposition'];
    let exportFilename = filename;
    
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/);
      if (filenameMatch) {
        exportFilename = filenameMatch[1];
      }
    }
    
    downloadBlob(response.data, exportFilename);
    return { success: true, message: 'Export completed successfully' };
  } catch (error) {
    console.error('Export error:', error);
    return { 
      success: false, 
      message: error.response?.data?.error || 'Export failed. Please try again.' 
    };
  }
};

/**
 * Generate export parameters based on user role
 */
export const getExportParams = (user) => {
  const params = new URLSearchParams();
  
  params.append('role', user.role);
  params.append('userId', user.id);
  
  if (user.faculty) {
    params.append('faculty', user.faculty);
  }
  
  return params.toString();
};