export function exportFaresToCSV(fares, filename = 'AirIndex_India_FareRecords.csv') {
    if (!fares || fares.length === 0)
        return;
    const headers = ['ID', 'Route', 'Origin', 'Destination', 'Airline', 'Class', 'Price (INR)', 'Source', 'Scraped At'];
    const rows = fares.map((f) => [
        f.id,
        `"${f.route}"`,
        `"${f.origin}"`,
        `"${f.destination}"`,
        `"${f.airline}"`,
        `"${f.travelClass}"`,
        f.price.toFixed(2),
        `"${f.source}"`,
        `"${new Date(f.scrapedAt).toISOString()}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
export function exportIndexSummaryToCSV(routes, filename = 'AirIndex_India_Route_Breakdown.csv') {
    if (!routes || routes.length === 0)
        return;
    const headers = ['Route', 'Origin', 'Destination', 'Index Value', 'Change vs Base (%)', 'Current Avg Price (INR)', 'Base Price (INR)', 'Is Anomaly Spike'];
    const rows = routes.map((r) => [
        `"${r.route}"`,
        `"${r.origin}"`,
        `"${r.destination}"`,
        r.indexValue.toFixed(1),
        `${r.pctChange >= 0 ? '+' : ''}${r.pctChange.toFixed(1)}%`,
        r.currentAvgPrice.toFixed(2),
        r.basePrice.toFixed(2),
        r.isSpike ? 'YES' : 'NO',
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
