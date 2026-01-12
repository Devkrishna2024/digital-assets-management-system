# Digital Asset Management System

A full-stack digital asset management (DAM) system built with Node.js/Express backend and React frontend, developed using Cursor AI assistant.

## Features

### Frontend (React)
- ✅ Drag & drop file upload interface
- ✅ Gallery view of uploaded assets
- ✅ Upload progress indicator
- ✅ Search and filter by file type, name, tags, and date
- ✅ View and download assets
- ✅ Error handling for upload failures and unsupported file types
- ✅ Tags support for asset organization
- ✅ Multi-select download (creates ZIP for multiple files)
- ✅ Multi-select delete functionality
- ✅ Responsive design with modern CSS

### Backend (Node.js/Express)
- ✅ RESTful API endpoints for asset management
- ✅ File upload with Multer (local storage)
- ✅ SQLite database for metadata storage
- ✅ Filtering and searching capabilities
- ✅ Support for images, videos, and PDFs
- ✅ File size validation (100MB limit)
- ✅ Bulk delete endpoint for multiple assets
- ✅ Proper video streaming with range request support

## Project Structure

```
digital-assets-management-system/
├── dam-backend/          # Node.js/Express backend
│   ├── server.js         # Main server file
│   ├── uploads/          # Uploaded files storage
│   └── assets.db         # SQLite database
├── dam-frontend/         # React frontend
│   └── src/
│       ├── components/   # React components
│       ├── hooks/        # Custom React hooks
│       ├── services/    # API service
│       └── utils/       # Utility functions
└── README.md            # This file
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd dam-backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:4000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd dam-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is busy)

## API Endpoints

### Upload Asset
```
POST /api/assets/upload
Content-Type: multipart/form-data
Body: file (required), tags (optional)
```

### Get All Assets
```
GET /api/assets
Query Parameters:
  - type: Filter by file type (image, video, application/pdf)
  - search: Search by filename or tags
  - tags: Filter by specific tags
  - sortBy: Sort field (uploadDate, originalName, size)
  - order: Sort order (ASC, DESC)
```

### Get Single Asset
```
GET /api/assets/:id
```

### Delete Asset
```
DELETE /api/assets/:id
```

### Bulk Delete Assets
```
POST /api/assets/delete-multiple
Body: { ids: [1, 2, 3] }
```

### Health Check
```
GET /api/health
```

## Development Process

This project was developed with AI assistance using Cursor. The development process included iterative refinement of features and UI improvements.

### AI-Generated Components

The following components were primarily generated with AI assistance:

1. **Backend Server Structure** - Express server setup, middleware configuration
2. **Database Schema** - SQLite table structure and queries
3. **File Upload Handling** - Multer configuration and validation
4. **API Endpoints** - RESTful endpoint implementations
5. **React Components** - Component structure and styling
6. **Custom Hooks** - useAssets and useUpload hooks
7. **Error Handling** - Error boundaries and validation

### Developer-Driven Decisions

1. **Architecture Choices** - Selected SQLite for simplicity, Express for backend framework
2. **UI/UX Design** - Chakra UI component selection and layout decisions
3. **Feature Prioritization** - Decided on core features vs. advanced features
4. **Code Organization** - File structure and component hierarchy
5. **Error Messages** - User-friendly error message wording

### Challenges Faced

1. **File Upload Progress** - Initially struggled with tracking upload progress. Solved by using Axios `onUploadProgress` callback.

2. **Database Query Building** - Dynamic query building for filters required careful parameter handling to prevent SQL injection. Used parameterized queries.

3. **React Query Integration** - Ensuring proper cache invalidation after uploads required understanding React Query's query key system.

4. **File Type Validation** - Needed to validate both on frontend and backend to prevent invalid uploads.

5. **CORS Configuration** - Had to properly configure CORS middleware to allow frontend-backend communication.

### AI Interaction Examples

**Prompt 1:** "Create a Node.js Express server with file upload capability using Multer"

**AI Response:** Generated complete server setup with Multer configuration, file validation, and upload endpoint.

**Evaluation:** The generated code was well-structured but needed adjustments for:
- Database integration
- Error handling improvements
- File size limits

**Prompt 2:** "Create a React component for displaying assets in a grid with filtering"

**AI Response:** Generated AssetGrid and AssetCard components with basic styling.

**Evaluation:** Good foundation but required:
- Tag display functionality
- File size formatting
- Better visual hierarchy
- Responsive design improvements

**Prompt 3:** "Add search and filter functionality to the asset list"

**AI Response:** Generated filter component and updated useAssets hook.

**Evaluation:** Correctly implemented query parameter handling but needed:
- Debouncing for search input
- Better filter UI/UX
- Clear filter functionality

## Technologies Used

### Backend
- **Express.js** - Web framework
- **Multer** - File upload middleware
- **SQLite3** - Database
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **React Query** - Data fetching and caching
- **Axios** - HTTP client
- **React Dropzone** - Drag & drop file upload
- **React Icons** - Icon library
- **JSZip** - Client-side ZIP file creation

## Future Enhancements

- [x] Multi-select download (ZIP creation)
- [x] Multi-select delete
- [x] Video streaming support
- [ ] Cloud storage integration (AWS S3, Cloudinary)
- [ ] User authentication and authorization
- [ ] Advanced tagging system with autocomplete
- [ ] Image thumbnails generation
- [ ] Asset preview modal
- [ ] Export/import functionality
- [ ] Asset versioning
- [ ] Activity log

## License

This project is created for portfolio purposes.
