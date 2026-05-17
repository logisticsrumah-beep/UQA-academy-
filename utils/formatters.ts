export const formatDate = (dateStr: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    
    // Add 14 hours to avoid timezone shifts pushing it to the previous day
    const adjustedDate = new Date(date.getTime() + 14 * 60 * 60 * 1000);

    // If it's the Excel/Google Sheets "zero" date (1899-12-30), it's likely just time
    if (adjustedDate.getFullYear() === 1899 && adjustedDate.getMonth() === 11 && adjustedDate.getDate() === 30) {
      return '';
    }

    const year = adjustedDate.getFullYear();
    const month = String(adjustedDate.getMonth() + 1).padStart(2, '0');
    const day = String(adjustedDate.getDate()).padStart(2, '0');
    
    return `${day}-${month}-${year}`;
  } catch (e) {
    return dateStr;
  }
};

export const formatMonth = (monthStr: string) => {
  if (!monthStr || typeof monthStr !== 'string') return monthStr || '-';
  
  // If it doesn't look like a date, return as is (e.g. "May 2026")
  if (!monthStr.includes('-') || !monthStr.includes('T')) return monthStr;
  
  try {
    const date = new Date(monthStr);
    if (isNaN(date.getTime())) return monthStr;
    
    // Add 14 hours to avoid timezone shifts pushing it to the previous day/month
    // This handles cases like 21:00 on the last day of the previous month
    const adjustedDate = new Date(date.getTime() + 14 * 60 * 60 * 1000);
    
    return adjustedDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  } catch (e) {
    return monthStr;
  }
};

export const formatTime = (timeStr: string) => {
  if (!timeStr) return '-';
  try {
    let date: Date;
    if (timeStr.includes('T')) {
      date = new Date(timeStr);
    } else {
      const parts = timeStr.split(':');
      const hours = parseInt(parts[0]);
      const minutes = parseInt(parts[1]);
      date = new Date();
      date.setHours(hours, minutes, 0, 0);
    }
    
    if (isNaN(date.getTime())) return timeStr;
    
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
  } catch (e) {
    return timeStr;
  }
};

export const formatVehicleInfo = (vehicle: any, t: (key: string) => string, vehicleId?: string) => {
  if (!vehicle) return `${t('unknownStudent') || 'Unknown Student'} ${vehicleId ? `(${vehicleId})` : ''}`;
  const name = vehicle.name || '';
  const rollNo = vehicle.rollNo ? `(${vehicle.rollNo})` : '';
  return `${name} ${rollNo}`;
};
