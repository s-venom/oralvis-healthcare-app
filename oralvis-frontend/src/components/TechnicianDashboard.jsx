import { useState } from 'react';
import axios from 'axios';
import '../styles/global.css';
import '../styles/TechnicianDashboard.css';

const TechnicianDashboard = () => {
  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    scanType: 'RGB',
    region: 'Frontal',
    image: null
  });

  const handleChange = (e) => {
    if (e.target.name === 'image') {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/upload`, data, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        }
      });
      alert('Upload successful');
      setFormData({ patientName: '', patientId: '', scanType: 'RGB', region: 'Frontal', image: null });
    } catch (err) {
      alert('Upload failed');
    }
  };

  return (
    <div className="container">
      <div className="upload-container">
        <h2>Upload Patient Scan</h2>
        <form onSubmit={handleSubmit}>
          <input name="patientName" onChange={handleChange} value={formData.patientName} placeholder="Patient Name" required />
          <input name="patientId" onChange={handleChange} value={formData.patientId} placeholder="Patient ID" required />
          <select name="scanType" onChange={handleChange} value={formData.scanType}>
            <option value="RGB">RGB</option>
          </select>
          <select name="region" onChange={handleChange} value={formData.region}>
            <option value="Frontal">Frontal</option>
            <option value="Upper Arch">Upper Arch</option>
            <option value="Lower Arch">Lower Arch</option>
          </select>
          <input type="file" name="image" onChange={handleChange} accept=".jpg,.png" required />
          <button type="submit">Upload Scan</button>
        </form>
      </div>
    </div>
  );
};

export default TechnicianDashboard;