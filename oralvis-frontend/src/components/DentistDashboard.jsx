import { useEffect, useState } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import '../styles/global.css';
import '../styles/DentistDashboard.css';

const DentistDashboard = () => {
  const [scans, setScans] = useState([]);

  useEffect(() => {
    const fetchScans = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/scans`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setScans(res.data);
      } catch (err) {
        console.error('Fetch error:', err);
        alert('Fetch failed');
      }
    };
    fetchScans();
  }, []);

  const handleViewImage = (url) => {
    window.open(url, '_blank');
  };

  const handleDownloadPDF = async (scan) => {
    try {
      console.log('Generating PDF for scan:', scan);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Add text
      pdf.setFontSize(12);
      pdf.text(`Patient Name: ${scan.patientName}`, 10, 10);
      pdf.text(`Patient ID: ${scan.patientId}`, 10, 20);
      pdf.text(`Scan Type: ${scan.scanType}`, 10, 30);
      pdf.text(`Region: ${scan.region}`, 10, 40);
      pdf.text(`Upload Date: ${new Date(scan.uploadDate).toLocaleString()}`, 10, 50);

      // Load image to get dimensions
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = scan.imageUrl;

      await new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          console.warn('Image load timeout - generating PDF without image');
          reject(new Error('Image load timeout'));
        }, 10000); // 10-second timeout

        img.onload = () => {
          clearTimeout(timeoutId);
          console.log('Image loaded successfully, dimensions:', img.naturalWidth, 'x', img.naturalHeight);
          resolve({ width: img.naturalWidth, height: img.naturalHeight });
        };

        img.onerror = (err) => {
          clearTimeout(timeoutId);
          console.error('Image load error (CORS or invalid URL):', err);
          reject(err);
        };
      });

      // Calculate image dimensions for PDF (A4: 210mm x 297mm, leave 10mm margins)
      const maxWidth = 190; // 210mm - 20mm margins
      const maxHeight = 237; // 297mm - 60mm for text
      let imgWidth = img.naturalWidth;
      let imgHeight = img.naturalHeight;

      // Convert pixel dimensions to mm (assume 96 DPI for web images)
      const dpi = 96;
      imgWidth = (imgWidth / dpi) * 25.4; // pixels to mm
      imgHeight = (imgHeight / dpi) * 25.4;

      // Scale to fit page while preserving aspect ratio
      const aspectRatio = imgWidth / imgHeight;
      if (imgWidth > maxWidth) {
        imgWidth = maxWidth;
        imgHeight = imgWidth / aspectRatio;
      }
      if (imgHeight > maxHeight) {
        imgHeight = maxHeight;
        imgWidth = imgHeight * aspectRatio;
      }

      console.log('PDF image dimensions (mm):', imgWidth, 'x', imgHeight);

      // Add image to PDF
      pdf.addImage(scan.imageUrl, 'PNG', 10, 60, imgWidth, imgHeight);
      pdf.save(`scan_report_${scan.patientId}.pdf`);
      console.log('PDF download triggered');
    } catch (err) {
      console.error('PDF generation error:', err);
      // Fallback: Text-only PDF
      const fallbackPdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      fallbackPdf.setFontSize(12);
      fallbackPdf.text(`Patient Name: ${scan.patientName}`, 10, 10);
      fallbackPdf.text(`Patient ID: ${scan.patientId}`, 10, 20);
      fallbackPdf.text(`Scan Type: ${scan.scanType}`, 10, 30);
      fallbackPdf.text(`Region: ${scan.region}`, 10, 40);
      fallbackPdf.text(`Upload Date: ${new Date(scan.uploadDate).toLocaleString()}`, 10, 50);
      fallbackPdf.text('(Image could not be embedded due to loading issues)', 10, 60);
      fallbackPdf.save(`scan_report_${scan.patientId}_text_only.pdf`);
      alert(`PDF generated without image: ${err.message}. Check Cloudinary CORS settings.`);
    }
  };

  return (
    <div className="container">
      <div className="viewer-container">
        <h2>Stored Scans</h2>
        {scans.length === 0 ? (
          <p>No scans available.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>ID</th>
                <th>Type</th>
                <th>Region</th>
                <th>Date</th>
                <th>Thumbnail</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {scans.map(scan => (
                <tr key={scan.id}>
                  <td>{scan.patientName}</td>
                  <td>{scan.patientId}</td>
                  <td>{scan.scanType}</td>
                  <td>{scan.region}</td>
                  <td>{new Date(scan.uploadDate).toLocaleString()}</td>
                  <td><img src={scan.imageUrl} alt="thumbnail" /></td>
                  <td>
                    <button className="view-btn" onClick={() => handleViewImage(scan.imageUrl)}>View Full</button>
                    <button className="download-btn" onClick={() => {
                      console.log('Download button clicked for scan:', scan.id);
                      handleDownloadPDF(scan);
                    }}>Download PDF</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default DentistDashboard;