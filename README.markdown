# OralVis Healthcare

OralVis Healthcare is a web application for dental scan management, allowing technicians to upload patient scans and dentists to view and download them as PDFs. Built with a React frontend, Express backend, SQLite database, and Cloudinary for image storage, it provides a secure, role-based system for dental professionals.

## Features
- **Role-Based Access**:
  - **Technician**: Upload dental scans with patient details (name, ID, scan type, region).
  - **Dentist**: View stored scans in a table and download them as PDFs with embedded images.
- **Authentication**: JWT-based login for secure access.
- **Image Storage**: Scans are uploaded to Cloudinary for reliable storage and retrieval.
- **PDF Generation**: Dentists can download scans as PDFs with patient details and high-resolution images.
- **Test Login Buttons**: Pre-fill login form with default credentials for easy testing (development only).

## Screenshots
1. **Login Page**  
   ![Login Page](screenshots/login.png)  
   (Description: Sleek card with form, blue "Login" button, and test buttons to pre-fill credentials: "Fill as Technician" (blue) and "Fill as Dentist" (green).)

2. **Technician Dashboard**  
   ![Technician Dashboard](screenshots/technician.png)  
   (Description: Clean form in a white card with dashed file input for scan uploads, featuring a blue submit button with hover animation.)

3. **Dentist Dashboard**  
   ![Dentist Dashboard](screenshots/dentist.png)  
   (Description: Responsive table with blue headers, hoverable thumbnails, and buttons for viewing (blue) and downloading PDFs (green).)

   ![Pdf](screenshots/report_pdf.png)

## Prerequisites
- **Node.js** (v16 or higher)
- **SQLite3**: For database management
- **Cloudinary Account**: For image storage
- **Git**: For cloning the repository
- **NPM**: For dependency management

## Setup Instructions

### Backend (`oralvis-backend`)
1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd oralvis-backend
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**:
   - Create a `.env` file in `oralvis-backend`:
     ```
     PORT=5000
     JWT_SECRET=supersecretkey
     CLOUDINARY_CLOUD_NAME=your_cloud_name
     CLOUDINARY_API_KEY=your_api_key
     CLOUDINARY_API_SECRET=your_api_secret
     ```
   - Replace Cloudinary credentials with those from your Cloudinary dashboard.

4. **Initialize Database**:
   - The app uses SQLite (`oralvis.db`). The backend seeds two users on startup:
     - Technician: `tech@example.com`, Password: `password123`
     - Dentist: `dentist@example.com`, Password: `password123`
   - Run `npm start` to create the database and seed users.

5. **Start the Backend**:
   ```bash
   npm start
   ```
   - Runs on `http://localhost:5000`.

### Frontend (`oralvis-frontend`)
1. **Navigate to Frontend**:
   ```bash
   cd oralvis-frontend
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**:
   - Create a `.env` file in `oralvis-frontend`:
     ```
     VITE_API_URL=http://localhost:5000
     VITE_ENABLE_TEST_BUTTONS=true
     ```
   - Set `VITE_ENABLE_TEST_BUTTONS=false` in production to hide test buttons.

4. **Start the Frontend**:
   ```bash
   npm run dev
   ```
   - Runs on `http://localhost:5173` (Vite default).

### Cloudinary Configuration
- Log in to your Cloudinary dashboard.
- Go to **Settings** > **Security** > **CORS** and add `http://localhost:5173` (or your deployed frontend URL) to allow image access.
- Ensure uploaded images are public and CORS-enabled for PDF embedding.

## Usage
1. **Access the App**:
   - Open `http://localhost:5173` in a browser.
2. **Login**:
   - **Manual Login**: Enter credentials (`tech@example.com` or `dentist@example.com`, password: `password123`) and click "Login".
   - **Test Login**:
     - Click "Fill as Technician" to pre-fill `tech@example.com` and `password123`.
     - Click "Fill as Dentist" to pre-fill `dentist@example.com` and `password123`.
     - Click "Login" to submit.
3. **Technician Dashboard**:
   - Upload a dental scan with patient details (name, ID, scan type, region).
   - Images are stored on Cloudinary.
4. **Dentist Dashboard**:
   - View a table of stored scans with thumbnails.
   - Click "View Full" to open the image in a new tab.
   - Click "Download PDF" to generate a PDF with patient details and the scan image at original size (scaled to fit A4 if needed).

## Troubleshooting
- **Login Failed**:
  - Check console logs (DevTools → Console) for errors (e.g., CORS, invalid credentials).
  - Ensure `VITE_API_URL=http://localhost:5000` in `oralvis-frontend/.env`.
  - Verify CORS in `backend/index.js`:
    ```javascript
    app.use(cors({ origin: 'http://localhost:5173' }));
    ```
  - Confirm users exist in `oralvis.db`:
    ```bash
    sqlite3 oralvis.db "SELECT * FROM users;"
    ```

- **PDF Download Fails**:
  - Check console for errors (e.g., CORS for Cloudinary images).
  - Verify Cloudinary CORS allows `http://localhost:5173`.
  - If no image in PDF, a fallback text-only PDF is generated with an alert.

- **Image Compression in PDF**:
  - Images are embedded at original size (or scaled to fit A4 with preserved aspect ratio) using PNG for lossless quality.
  - Ensure uploaded scans are high-resolution.

## Additional Notes
- **Styling**: Uses Roboto font, a soft blue/white palette, and smooth animations for a professional healthcare UI.
- **Test Buttons**: Pre-fill login form with default credentials for testing. Disable in production by setting `VITE_ENABLE_TEST_BUTTONS=false`.
- **PDF Generation**: Uses `jsPDF` to embed images without compression, with dynamic sizing to fit A4 pages.
- **Deployment**:
  - Update `VITE_API_URL` to your backend URL (e.g., `https://your-backend.onrender.com`).
  - Host backend on a platform like Render or Heroku, and frontend on Vercel or Netlify.
  - Ensure Cloudinary CORS allows your deployed frontend URL.

## Development Notes
- **Frontend**: React with Vite, styled with CSS (Roboto font via Google Fonts).
- **Backend**: Express with SQLite and Cloudinary for image storage.
- **Dependencies**:
  - Backend: `express`, `cors`, `jsonwebtoken`, `bcrypt`, `sqlite3`, `cloudinary`, `multer`, `dotenv`
  - Frontend: `react`, `react-router-dom`, `axios`, `jspdf`
- **Recent Fixes**:
  - Resolved login failures by ensuring CORS and `.env` setup.
  - Fixed PDF download by removing `html2canvas` and using direct image embedding.
  - Added test login buttons to pre-fill credentials without auto-submitting.

## Contributing
- Fork the repository and create a pull request with detailed changes.
- Report issues via GitHub Issues, including console logs and screenshots.
