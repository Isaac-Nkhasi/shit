import React, { useState } from 'react';
import { handleExport } from '../../utils/exportUtils';

const ExportButton = ({ 
  exportFunction, 
  params = {}, 
  filename = 'export',
  buttonText = 'Export to Excel',
  variant = 'outline-success',
  size = 'sm',
  className = ''
}) => {
  const [exporting, setExporting] = useState(false);

  const handleClick = async () => {
    setExporting(true);
    
    const result = await handleExport(exportFunction, params, filename);
    
    if (!result.success) {
      alert(result.message);
    }
    
    setExporting(false);
  };

  const btnClass = `btn btn-${variant} ${size === 'sm' ? 'btn-sm' : ''} ${className}`;

  return (
    <button 
      className={btnClass}
      onClick={handleClick}
      disabled={exporting}
    >
      {exporting ? (
        <>
          <span className="spinner-border spinner-border-sm me-2" role="status">
            <span className="visually-hidden">Loading...</span>
          </span>
          Exporting...
        </>
      ) : (
        <>
          📊 {buttonText}
        </>
      )}
    </button>
  );
};

export default ExportButton;