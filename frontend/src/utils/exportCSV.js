export const exportToCSV = (data, filename, columns) => {
  // If columns are provided, map only those fields
  let exportData = data;
  if (columns) {
    exportData = data.map(row => {
      const newRow = {};
      columns.forEach(col => {
        newRow[col.header] = row[col.accessor];
      });
      return newRow;
    });
  }
  
  // Convert to CSV
  const headers = Object.keys(exportData[0] || {});
  const csvRows = [];
  
  // Add headers
  csvRows.push(headers.join(','));
  
  // Add rows
  for (const row of exportData) {
    const values = headers.map(header => {
      const value = row[header]?.toString() || '';
      // Escape quotes and wrap in quotes if contains comma
      const escaped = value.replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }
  
  // Create blob and download
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};
