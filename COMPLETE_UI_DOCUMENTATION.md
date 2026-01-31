# DSpace React UI - Complete Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Tech Stack](#architecture--tech-stack)
3. [Authentication System](#authentication-system)
4. [API Integration](#api-integration)
5. [Pages & Components](#pages--components)
6. [State Management](#state-management)
7. [Routing](#routing)
8. [Common Patterns](#common-patterns)

---

## Project Overview

A React-based frontend for DSpace 7 digital repository system, providing a modern UI for managing collections, items, bitstreams, users, and workflows.

### Key Features
- Authentication & Authorization with JWT tokens
- Hierarchical collection management
- Item browsing and search
- PDF/Image viewing with secure downloads
- User and group management
- Workflow management
- Batch import functionality
- Access control and permissions

---

## Architecture & Tech Stack

### Frontend Stack
- **React 18** with TypeScript
- **Material-UI v5** for UI components
- **React Router v6** for navigation
- **Axios** for HTTP requests
- **PDF.js** for PDF rendering
- **Bootstrap 5** for grid system

### Project Structure
```
src/
├── api/                    # API service layer
├── components/             # Reusable UI components
├── contexts/              # React Context providers
├── pages/                 # Page components
├── layout/                # Layout components (Sidebar, Content)
├── routing/               # Route configuration
├── styles/                # Global CSS
├── utils/                 # Utility functions
└── types/                 # TypeScript type definitions
```

---

## Authentication System

### Authentication Flow

#### 1. Login Process
**Component**: `src/pages/Login/Login.tsx`

**UI Elements**:
- Email/Username text field
- Password text field
- Login button
- "Remember me" checkbox
- Links to "Create account" and "Forgot password"

**Process Flow**:
```typescript
// User enters credentials → handleLogin() → AuthContext.login()
const handleLogin = async () => {
  try {
    await login(email, password);
  } catch (err) {
    setError("Invalid email or password");
  }
};
```

#### 2. Auth Context
**File**: `src/contexts/AuthContext.tsx`

**State Management**:
```typescript
interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin?: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}
```

**Login Function**:
```typescript
const login = async (email: string, password: string) => {
  const response = await authLogin(email, password);
  if (response) {
    setIsAuthenticated(true);
    const userId = await getAuthStatus();
    if (userId) {
      localStorage.setItem("userId", userId);
      const groupsData = await fetchUserGroupsList(userId);
      const adminGroup = groupsData.groups?.some(
        (group: any) => group.name === "Administrator"
      );
      setIsAdmin(!!adminGroup);
      localStorage.setItem("isAdmin", JSON.stringify(!!adminGroup));
    }
  }
};
```

#### 3. API Call - Login
**File**: `src/api/authApi.ts`

**Endpoint**: `POST /api/authn/login`

**Request Payload**:
```json
{
  "user": "admin@example.com",
  "password": "password123"
}
```

**Request Headers**:
```javascript
{
  "Content-Type": "application/x-www-form-urlencoded",
  "X-XSRF-TOKEN": "<csrf-token>"
}
```

**Response** (Status 200):
```javascript
// Authorization token in response headers
headers: {
  "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Storage**:
```javascript
localStorage.setItem("authToken", authToken);
localStorage.setItem("userId", userId);
localStorage.setItem("isAdmin", "true");
```

#### 4. Auth Status Check
**Endpoint**: `GET /api/authn/status`

**Request Headers**:
```javascript
{
  "Authorization": "Bearer <token>"
}
```

**Response**:
```json
{
  "authenticated": true,
  "type": "status",
  "_links": {
    "eperson": {
      "href": "https://api.example.com/api/eperson/epersons/75c3ab94-832e-4d84-9b5c-10b046200c09"
    }
  }
}
```

**Extract User ID**:
```typescript
const uuid = response.data._links.eperson.href.split("/").pop();
// Returns: "75c3ab94-832e-4d84-9b5c-10b046200c09"
```

---

## API Integration

### CSRF Token Management
**File**: `src/api/csrf.ts`

**Endpoint**: `GET /api/authn/login`

**Purpose**: Fetch CSRF token before making state-changing requests

**Usage**:
```typescript
const csrfToken = await fetchCsrfToken();
// Used in headers: "X-XSRF-TOKEN": csrfToken
```

### Axios Instance
**File**: `src/api/axiosInstance.ts`

**Configuration**:
```typescript
const axiosInstance = axios.create({
  baseURL: siteConfig.apiEndpoint,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "Authorization": localStorage.getItem("authToken") || ""
  }
});
```

---

## Pages & Components

### 1. Home Page
**File**: `src/pages/Home/Home.tsx`

**Purpose**: Display categorized collections with search capability

**UI Structure**:
- Carousel component at top
- "Classification" header with decorative underline
- Category groups (collapsible dropdowns)
- Standalone collection cards
- MEDANTA.png background on cards

**State**:
```typescript
const [isLoggedIn, setIsLoggedIn] = useState(false);
const [userGroups, setUserGroups] = useState<string[]>([]);
const [standaloneCollections, setStandaloneCollections] = useState<CollectionCard[]>([]);
const [categoryGroups, setCategoryGroups] = useState<CategoryGroup[]>([]);
const [loading, setLoading] = useState(true);
```

**Data Types**:
```typescript
interface CollectionCard {
  title: string;
  description: string;
  collectionId: string;
}

interface CategoryGroup {
  category: string;
  collections: CollectionCard[];
  isExpanded: boolean;
}
```

**API Call - Fetch Collections**:
**Endpoint**: `GET /api/core/collections?size=50`

**Response**:
```json
{
  "_embedded": {
    "collections": [
      {
        "id": "collection-uuid",
        "name": "NURSING_EDUCATION",
        "handle": "123456789/123",
        "metadata": {
          "dc.description": [
            { "value": "Collection for nursing education materials" }
          ]
        },
        "_links": {
          "self": { "href": "..." }
        }
      }
    ]
  },
  "page": {
    "size": 50,
    "totalElements": 18,
    "totalPages": 1,
    "number": 0
  }
}
```

**Collection Grouping Logic**:
```typescript
// Collection name: "NURSING_EDUCATION"
const parts = name.split("_"); // ["NURSING", "EDUCATION"]

if (parts.length > 1) {
  const category = parts[0].charAt(0) + parts[0].slice(1).toLowerCase();
  // "Nursing"
  
  const subTitle = parts.slice(1).join("_").charAt(0) + 
                   parts.slice(1).join("_").slice(1).toLowerCase();
  // "Education"
  
  categoryMap[category].push({ title: subTitle, ... });
}
```

**User Groups API Call**:
**Endpoint**: `GET /api/eperson/epersons/{userId}/groups`

**Response**:
```json
{
  "_embedded": {
    "groups": [
      {
        "id": "group-uuid",
        "name": "Administrator",
        "type": "group"
      },
      {
        "id": "group-uuid-2",
        "name": "NURSING_Read",
        "type": "group"
      }
    ]
  }
}
```

**Permission Check**:
```typescript
const normalizedName = "NURSING_EDUCATION".replace(/\s+/g, "");
const hasReadAccess = isAdmin || userGroups.includes(`${normalizedName}_Read`);
```

**Click Handler**:
```typescript
const handleCardClick = (collectionId: string) => {
  navigate(`/adminSearch?page=0&size=10&sort=score%2CDESC&scope=${collectionId}`);
};
```

---

### 2. Search Page
**File**: `src/pages/Search/Search.tsx`

**Purpose**: Search items within collections with filtering and bulk operations

**UI Elements**:
- Search input with filters (Title, Author, Subject, etc.)
- Date range pickers
- Results grid with thumbnails
- Pagination
- Select All checkbox
- Bulk action buttons (Delete, Download)

**State**:
```typescript
const [searchResults, setSearchResults] = useState<any[]>([]);
const [selectedItems, setSelectedItems] = useState<string[]>([]);
const [filters, setFilters] = useState({
  query: "",
  title: "",
  author: "",
  subject: "",
  dateFrom: null,
  dateTo: null
});
const [pagination, setPagination] = useState({
  page: 0,
  size: 10,
  totalPages: 0
});
```

**API Call - Search**:
**Endpoint**: `GET /api/discover/search/objects`

**Query Parameters**:
```
?query=<search-term>
&page=0
&size=10
&sort=score,DESC
&scope=<collection-id>
&f.title=<title-filter>,contains
&f.author=<author-filter>,contains
&f.dateIssued=[<from-date> TO <to-date>],equals
```

**Response**:
```json
{
  "_embedded": {
    "searchResult": {
      "_embedded": {
        "objects": [
          {
            "_embedded": {
              "indexableObject": {
                "id": "item-uuid",
                "name": "Item Title",
                "handle": "123456789/456",
                "metadata": {
                  "dc.title": [{ "value": "Item Title" }],
                  "dc.contributor.author": [{ "value": "John Doe" }],
                  "dc.date.issued": [{ "value": "2024-01-15" }]
                }
              }
            }
          }
        ]
      },
      "page": {
        "size": 10,
        "totalElements": 45,
        "totalPages": 5,
        "number": 0
      }
    }
  }
}
```

**Select All Functionality**:
```typescript
const handleSelectAll = () => {
  if (selectedItems.length === searchResults.length) {
    setSelectedItems([]); // Deselect all
  } else {
    setSelectedItems(searchResults.map(item => item.uuid)); // Select all
  }
};
```

---

### 3. Item Details Page
**File**: `src/pages/book-detail/bookDetails.tsx`

**Purpose**: Display item metadata and bitstreams with preview capability

**UI Sections**:
1. **Thumbnail Preview** - First image or PDF page
2. **Metadata Display** - All dc.* fields
3. **Bitstream List** - Original files with download buttons
4. **Action Buttons** - Edit, Delete (admin only)

**State**:
```typescript
const [itemData, setItemData] = useState<any>(null);
const [bitstreams, setBitstreams] = useState<any[]>([]);
const [thumbnailBitstream, setThumbnailBitstream] = useState<any>(null);
const [loading, setLoading] = useState(true);
```

**API Call - Fetch Item**:
**Endpoint**: `GET /api/core/items/{itemId}?projection=full`

**Response**:
```json
{
  "id": "item-uuid",
  "name": "Document Title",
  "handle": "123456789/789",
  "metadata": {
    "dc.title": [{ "value": "Document Title" }],
    "dc.contributor.author": [{ "value": "Jane Smith" }],
    "dc.description.abstract": [{ "value": "Abstract text..." }],
    "dc.date.issued": [{ "value": "2024-01-20" }]
  },
  "_embedded": {
    "bundles": [
      {
        "name": "ORIGINAL",
        "_embedded": {
          "bitstreams": [
            {
              "id": "bitstream-uuid",
              "name": "document.pdf",
              "sizeBytes": 1048576,
              "checkSum": {
                "value": "abc123...",
                "checkSumAlgorithm": "MD5"
              },
              "_links": {
                "content": { "href": "/api/core/bitstreams/{id}/content" }
              }
            }
          ]
        }
      },
      {
        "name": "THUMBNAIL",
        "_embedded": {
          "bitstreams": [...]
        }
      }
    ]
  }
}
```

**Thumbnail Logic**:
```typescript
// Find thumbnail bundle
const thumbnailBundle = bundles.find(b => b.name === "THUMBNAIL");
const thumbnails = thumbnailBundle?._embedded?.bitstreams || [];

// Filter for images
const imageThumbnails = thumbnails.filter(b => 
  /\.(jpg|jpeg|png|gif|webp|pdf)$/i.test(b.name)
);

// Fallback to first PDF page
if (imageThumbnails.length === 0) {
  const originalBundle = bundles.find(b => b.name === "ORIGINAL");
  const pdfs = originalBundle?._embedded?.bitstreams?.filter(b => 
    /\.pdf$/i.test(b.name)
  ) || [];
  
  if (pdfs.length > 0) {
    setThumbnailBitstream(pdfs[0]); // Render first page using PDF.js
  }
}
```

**Secure Image Component**:
```typescript
// Component that handles authenticated image/PDF requests
<SecureImage
  bitstreamId={bitstream.id}
  fileName={bitstream.name}
  pageNumber={1} // For PDFs
  style={{ width: "100%", height: "auto" }}
/>
```

---

### 4. Create/Edit Item
**File**: `src/pages/Item/createItem.tsx`, `src/pages/Item/editItem.tsx`

**Purpose**: Form-based item creation and editing

**UI Structure**:
- Dynamic form fields based on metadata schema
- File upload for bitstreams
- Collection selector
- Metadata validation

**State**:
```typescript
const [formData, setFormData] = useState<Record<string, string>>({});
const [files, setFiles] = useState<File[]>([]);
const [selectedCollection, setSelectedCollection] = useState("");
const [metadataFields, setMetadataFields] = useState<MetadataField[]>([]);
```

**Metadata Field Types**:
```typescript
interface MetadataField {
  key: string;         // e.g., "dc.title"
  label: string;       // e.g., "Title"
  required: boolean;
  type: "text" | "textarea" | "date" | "select";
  options?: string[];  // For select fields
}
```

**API Call - Create Item**:
**Endpoint**: `POST /api/core/items?owningCollection={collectionId}`

**Request Payload**:
```json
{
  "name": "Item Title",
  "metadata": {
    "dc.title": [{ "value": "Item Title" }],
    "dc.contributor.author": [{ "value": "Author Name" }],
    "dc.date.issued": [{ "value": "2024-01-20" }],
    "dc.description.abstract": [{ "value": "Abstract text" }]
  },
  "type": "item"
}
```

**Response**:
```json
{
  "id": "new-item-uuid",
  "name": "Item Title",
  "handle": "123456789/999",
  ...
}
```

**API Call - Upload Bitstream**:
**Endpoint**: `POST /api/core/items/{itemId}/bitstreams`

**Request** (multipart/form-data):
```javascript
const formData = new FormData();
formData.append("file", fileBlob, "document.pdf");

// Headers
{
  "Content-Type": "multipart/form-data",
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "<csrf-token>"
}
```

**Response**:
```json
{
  "id": "bitstream-uuid",
  "name": "document.pdf",
  "sizeBytes": 1048576,
  "bundleName": "ORIGINAL"
}
```

---

### 5. Collection Management
**File**: `src/pages/collection/createCollection.tsx`

**Purpose**: Create and configure collections within communities

**UI Elements**:
- Collection name input
- Description textarea
- Community selector (hierarchical)
- Access policy configuration

**State**:
```typescript
const [collectionData, setCollectionData] = useState({
  name: "",
  description: "",
  communityId: ""
});
const [policies, setPolicies] = useState<Policy[]>([]);
```

**API Call - Create Collection**:
**Endpoint**: `POST /api/core/collections?parent={communityId}`

**Request Payload**:
```json
{
  "name": "MEDICAL_RECORDS",
  "metadata": {
    "dc.title": [{ "value": "MEDICAL_RECORDS" }],
    "dc.description": [{ "value": "Medical records collection" }]
  },
  "type": "collection"
}
```

**Response**:
```json
{
  "id": "collection-uuid",
  "name": "MEDICAL_RECORDS",
  "handle": "123456789/111",
  "type": "collection",
  "_links": {
    "parentCommunity": { "href": "..." }
  }
}
```

**API Call - Fetch Communities (for selector)**:
**Endpoint**: `GET /api/core/communities/search/top?size=50`

**Response**:
```json
{
  "_embedded": {
    "communities": [
      {
        "id": "community-uuid",
        "name": "Main Community",
        "_embedded": {
          "subcommunities": [...]
        }
      }
    ]
  }
}
```

---

### 6. Access Control / User Management
**File**: `src/pages/access-control/userManagement.tsx`

**Purpose**: Manage users, groups, and permissions

**UI Sections**:
1. **User List** - Table with search/filter
2. **Add User** - Form for new user creation
3. **Edit User** - Update user details and group memberships
4. **Group Management** - Create/edit groups

**State**:
```typescript
const [users, setUsers] = useState<User[]>([]);
const [groups, setGroups] = useState<Group[]>([]);
const [selectedUser, setSelectedUser] = useState<User | null>(null);
```

**Types**:
```typescript
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  groups: string[];
  canLogIn: boolean;
}

interface Group {
  id: string;
  name: string;
  permanent: boolean;
  members: string[];
}
```

**API Call - Fetch Users**:
**Endpoint**: `GET /api/eperson/epersons?size=100`

**Response**:
```json
{
  "_embedded": {
    "epersons": [
      {
        "id": "user-uuid",
        "email": "user@example.com",
        "netid": "user123",
        "canLogIn": true,
        "metadata": {
          "eperson.firstname": [{ "value": "John" }],
          "eperson.lastname": [{ "value": "Doe" }]
        }
      }
    ]
  }
}
```

**API Call - Create User**:
**Endpoint**: `POST /api/eperson/epersons`

**Request Payload**:
```json
{
  "email": "newuser@example.com",
  "canLogIn": true,
  "metadata": {
    "eperson.firstname": [{ "value": "Jane" }],
    "eperson.lastname": [{ "value": "Smith" }]
  }
}
```

**API Call - Add User to Group**:
**Endpoint**: `POST /api/eperson/groups/{groupId}/epersons`

**Request Payload**:
```
Content-Type: text/uri-list

https://api.example.com/api/eperson/epersons/{userId}
```

**API Call - Fetch User Groups**:
**Endpoint**: `GET /api/eperson/epersons/{userId}/groups`

**Response**:
```json
{
  "_embedded": {
    "groups": [
      {
        "id": "group-uuid",
        "name": "NURSING_Read",
        "permanent": false
      }
    ]
  }
}
```

---

### 7. Workflow Management
**File**: `src/pages/workflow/workflow.tsx`

**Purpose**: Review and approve items in workflow

**UI Elements**:
- Workflow pool tabs (My Tasks, Pooled Tasks)
- Item preview
- Approve/Reject buttons
- Comments textarea

**State**:
```typescript
const [workflowItems, setWorkflowItems] = useState<WorkflowItem[]>([]);
const [selectedItem, setSelectedItem] = useState<WorkflowItem | null>(null);
const [comment, setComment] = useState("");
```

**Type**:
```typescript
interface WorkflowItem {
  id: string;
  itemId: string;
  itemName: string;
  submitter: string;
  submissionDate: string;
  workflowStep: string;
}
```

**API Call - Fetch Workflow Items**:
**Endpoint**: `GET /api/workflow/workflowitems?size=20`

**Response**:
```json
{
  "_embedded": {
    "workflowitems": [
      {
        "id": "workflow-uuid",
        "_embedded": {
          "item": {
            "id": "item-uuid",
            "name": "Item in workflow",
            "metadata": {...}
          },
          "submitter": {
            "id": "user-uuid",
            "email": "submitter@example.com"
          }
        }
      }
    ]
  }
}
```

**API Call - Claim Task**:
**Endpoint**: `POST /api/workflow/claimedtasks`

**Request Payload**:
```
Content-Type: text/uri-list

https://api.example.com/api/workflow/workflowitems/{workflowItemId}
```

**API Call - Approve Item**:
**Endpoint**: `POST /api/workflow/claimedtasks/{taskId}?submit_approve=true`

**Request Payload**:
```json
{
  "comment": "Approved - looks good"
}
```

---

### 8. Batch Import
**File**: `src/pages/BatchImport/BatchImport.tsx`

**Purpose**: Bulk upload items from CSV/ZIP

**UI Elements**:
- File upload (CSV metadata + ZIP of files)
- Collection selector
- Progress indicator
- Error report

**State**:
```typescript
const [csvFile, setCsvFile] = useState<File | null>(null);
const [zipFile, setZipFile] = useState<File | null>(null);
const [collectionId, setCollectionId] = useState("");
const [importing, setImporting] = useState(false);
const [progress, setProgress] = useState(0);
```

**CSV Format**:
```csv
filename,dc.title,dc.contributor.author,dc.date.issued,dc.description.abstract
document1.pdf,"Title 1","Author 1","2024-01-15","Abstract 1"
document2.pdf,"Title 2","Author 2","2024-01-16","Abstract 2"
```

**API Call - Batch Import**:
**Endpoint**: `POST /api/core/items/batchimport`

**Request** (multipart/form-data):
```javascript
const formData = new FormData();
formData.append("metadata", csvFile);
formData.append("files", zipFile);
formData.append("collectionId", collectionId);
```

**Response**:
```json
{
  "processId": "process-uuid",
  "status": "RUNNING",
  "itemsProcessed": 0,
  "itemsTotal": 50
}
```

**API Call - Check Process Status**:
**Endpoint**: `GET /api/system/processes/{processId}`

**Response**:
```json
{
  "processId": "process-uuid",
  "processStatus": "COMPLETED",
  "parameters": [...],
  "files": [
    {
      "name": "import-report.txt",
      "type": "output"
    }
  ]
}
```

---

### 9. Sidebar Navigation
**File**: `src/layout/Sidebar/Sidebar.tsx`

**Purpose**: Main navigation with permission-based menu items

**UI Structure**:
- Logo at top
- Hierarchical menu with icons
- Expandable collection categories
- Dynamic width (260px → 320px on expand)

**State**:
```typescript
const [expandedCollections, setExpandedCollections] = useState<string[]>([]);
const [userGroups, setUserGroups] = useState<string[]>([]);
const [collections, setCollections] = useState<any[]>([]);
```

**Permission Logic**:
```typescript
const canRead = (collectionName: string) => {
  const normalized = collectionName.replace(/\s+/g, "");
  return isAdmin || userGroups.includes(`${normalized}_Read`);
};

const canUpload = (collectionName: string) => {
  const normalized = collectionName.replace(/\s+/g, "");
  return isAdmin || userGroups.includes(`${normalized}_Upload`);
};

const canAdmin = (collectionName: string) => {
  const normalized = collectionName.replace(/\s+/g, "");
  return isAdmin || userGroups.includes(`${normalized}_Admin`);
};
```

**Menu Structure**:
```typescript
const menuItems = [
  { label: "Home", path: "/", icon: <HomeIcon /> },
  { 
    label: "Browse", 
    icon: <SearchIcon />,
    children: [
      { label: "All Items", path: "/adminSearch" },
      { label: "By Author", path: "/browse/author" }
    ]
  },
  {
    label: "Collections",
    icon: <FolderIcon />,
    children: collections.map(col => ({
      label: col.name,
      path: `/adminSearch?scope=${col.id}`,
      visible: canRead(col.name)
    }))
  },
  {
    label: "Admin",
    icon: <AdminIcon />,
    visible: isAdmin,
    children: [
      { label: "Users", path: "/access-control" },
      { label: "Groups", path: "/group" },
      { label: "Collections", path: "/createCollection" }
    ]
  }
];
```

---

### 10. PDF Viewer
**File**: `src/pages/PDFViewer/PDFViewer.tsx`

**Purpose**: Full-screen PDF viewing with navigation

**UI Elements**:
- PDF canvas
- Page navigation (prev/next)
- Page counter (e.g., "1 / 10")
- Zoom controls
- Download button

**State**:
```typescript
const [pdf, setPdf] = useState<any>(null);
const [currentPage, setCurrentPage] = useState(1);
const [totalPages, setTotalPages] = useState(0);
const [scale, setScale] = useState(1.5);
```

**PDF.js Integration**:
```typescript
import * as pdfjsLib from 'pdfjs-dist';

// Set worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// Load PDF
const loadPdf = async (bitstreamId: string) => {
  const url = `${API_URL}/api/core/bitstreams/${bitstreamId}/content`;
  
  const loadingTask = pdfjsLib.getDocument({
    url,
    httpHeaders: {
      'Authorization': localStorage.getItem('authToken')
    }
  });
  
  const pdfDoc = await loadingTask.promise;
  setPdf(pdfDoc);
  setTotalPages(pdfDoc.numPages);
  renderPage(1);
};

// Render page
const renderPage = async (pageNum: number) => {
  const page = await pdf.getPage(pageNum);
  const viewport = page.getViewport({ scale });
  
  const canvas = canvasRef.current;
  const context = canvas.getContext('2d');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  
  await page.render({
    canvasContext: context,
    viewport: viewport
  }).promise;
};
```

---

### 11. Secure Downloads
**File**: `src/api/bitstream.ts`

**Purpose**: Download files with authentication

**Function**:
```typescript
export const downloadBitstream = async (bitstreamId: string, fileName: string) => {
  try {
    const authToken = localStorage.getItem("authToken");
    
    const response = await axios.get(
      `${siteConfig.apiEndpoint}/api/core/bitstreams/${bitstreamId}/content`,
      {
        headers: {
          Authorization: authToken || "",
        },
        responseType: "blob",
        withCredentials: true,
      }
    );

    // Create blob URL and trigger download
    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    showToast("Download started", "success");
  } catch (error) {
    showToast("Download failed", "error");
  }
};
```

**Usage**:
```tsx
<Button onClick={() => downloadBitstream(bitstream.id, bitstream.name)}>
  Download
</Button>
```

---

## State Management

### Context Providers

#### 1. AuthContext
**File**: `src/contexts/AuthContext.tsx`

**Provides**:
- `isAuthenticated: boolean`
- `isAdmin: boolean`
- `login(email, password): Promise<void>`
- `logout(): void`
- `loading: boolean`

**Usage**:
```typescript
const { isAuthenticated, isAdmin, login, logout } = useAuth();
```

#### 2. ToastProvider
**File**: `src/contexts/ToastProvider.tsx`

**Provides**:
```typescript
showToast(message: string, type: "success" | "error" | "warning" | "info")
```

**Usage**:
```typescript
import { showToast } from "../contexts/ToastProvider";

showToast("Item created successfully", "success");
showToast("Error creating item", "error");
```

#### 3. CsrfContext
**File**: `src/contexts/CsrfContext.tsx`

**Provides**: CSRF token management

**Usage**:
```typescript
const { csrfToken } = useCsrf();
```

---

## Routing

**File**: `src/routing/AppRoutes.tsx`

**Route Configuration**:
```typescript
const routes = [
  { path: "/", element: <Home />, protected: false },
  { path: "/login", element: <Login />, protected: false },
  { path: "/adminSearch", element: <Search />, protected: true },
  { path: "/bookDetails/:id", element: <BookDetails />, protected: true },
  { path: "/createItem", element: <CreateItem />, protected: true, adminOnly: true },
  { path: "/editItem/:id", element: <EditItem />, protected: true },
  { path: "/access-control", element: <UserManagement />, protected: true, adminOnly: true },
  { path: "/group", element: <GroupManagement />, protected: true, adminOnly: true },
  { path: "/workflow", element: <Workflow />, protected: true },
  { path: "/batch-import", element: <BatchImport />, protected: true, adminOnly: true }
];
```

**Protected Route Wrapper**:
```typescript
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) return <Loader />;
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" />;
  }
  
  return children;
};
```

---

## Common Patterns

### 1. API Call Pattern
```typescript
const fetchData = async () => {
  try {
    setLoading(true);
    const response = await apiFunction(params);
    setData(response.data);
  } catch (error) {
    showToast("Error loading data", "error");
    console.error(error);
  } finally {
    setLoading(false);
  }
};
```

### 2. Form Handling Pattern
```typescript
const [formData, setFormData] = useState({
  field1: "",
  field2: ""
});

const handleChange = (field: string, value: string) => {
  setFormData(prev => ({
    ...prev,
    [field]: value
  }));
};

const handleSubmit = async () => {
  try {
    await submitApi(formData);
    showToast("Success", "success");
    navigate("/success-page");
  } catch (error) {
    showToast("Error", "error");
  }
};
```

### 3. Pagination Pattern
```typescript
const [page, setPage] = useState(0);
const [size, setSize] = useState(10);
const [totalPages, setTotalPages] = useState(0);

const handlePageChange = (newPage: number) => {
  setPage(newPage);
  fetchData(newPage, size);
};

// In API call
const response = await api.get(`/endpoint?page=${page}&size=${size}`);
setTotalPages(response.data.page.totalPages);
```

### 4. File Upload Pattern
```typescript
const [selectedFile, setSelectedFile] = useState<File | null>(null);

const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (file) {
    setSelectedFile(file);
  }
};

const handleUpload = async () => {
  if (!selectedFile) return;
  
  const formData = new FormData();
  formData.append("file", selectedFile);
  
  await uploadApi(formData);
};
```

### 5. Permission Check Pattern
```typescript
const canPerformAction = (collectionName: string, action: 'Read' | 'Upload' | 'Admin') => {
  const isAdmin = userGroups.includes("Administrator");
  if (isAdmin) return true;
  
  const normalizedName = collectionName.replace(/\s+/g, "");
  return userGroups.includes(`${normalizedName}_${action}`);
};
```

---

## Component Styling Patterns

### Material-UI Components
```tsx
import { Button, TextField, Container, Box, Typography } from "@mui/material";

<Container maxWidth="lg">
  <Box sx={{ padding: 3 }}>
    <Typography variant="h4" gutterBottom>
      Page Title
    </Typography>
    
    <TextField
      fullWidth
      label="Input Label"
      variant="outlined"
      margin="normal"
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
    
    <Button
      variant="contained"
      color="primary"
      onClick={handleSubmit}
    >
      Submit
    </Button>
  </Box>
</Container>
```

### Bootstrap Grid
```tsx
<div className="container">
  <div className="row g-4">
    <div className="col-12 col-md-6 col-lg-4">
      <div className="card">
        Card content
      </div>
    </div>
  </div>
</div>
```

### Custom CSS Modules
```tsx
import styles from "./Component.module.css";

<div className={styles.container}>
  <h1 className={styles.title}>Title</h1>
</div>
```

---

## Key API Endpoints Summary

| Endpoint | Method | Purpose | Auth Required |
|----------|--------|---------|---------------|
| `/api/authn/login` | POST | User login | No |
| `/api/authn/status` | GET | Check auth status | Yes |
| `/api/authn/logout` | POST | User logout | Yes |
| `/api/core/collections` | GET | List collections | Yes |
| `/api/core/collections/{id}` | GET | Get collection | Yes |
| `/api/core/items` | GET/POST | List/create items | Yes |
| `/api/core/items/{id}` | GET/PATCH/DELETE | Get/update/delete item | Yes |
| `/api/core/bitstreams/{id}/content` | GET | Download bitstream | Yes |
| `/api/discover/search/objects` | GET | Search items | Yes |
| `/api/eperson/epersons` | GET/POST | List/create users | Yes (Admin) |
| `/api/eperson/groups` | GET/POST | List/create groups | Yes (Admin) |
| `/api/workflow/workflowitems` | GET | List workflow items | Yes |
| `/api/system/processes` | GET | List processes | Yes |

---

## Environment Configuration

**File**: `src/data/data.ts`

```typescript
export const siteConfig = {
  name: "DSpace Repository",
  apiEndpoint: "http://localhost:8080/server",
  uiUrl: "http://localhost:4000",
  itemsPerPage: 10,
  maxFileSize: 52428800, // 50MB
  allowedFileTypes: [".pdf", ".doc", ".docx", ".jpg", ".png"]
};
```

---

## Complete Component Tree

```
App
├── AuthProvider
│   ├── ToastProvider
│   │   ├── CsrfProvider
│   │   │   └── AppRoutes
│   │   │       ├── Layout (Sidebar + Content)
│   │   │       │   ├── Home
│   │   │       │   │   └── Carousel
│   │   │       │   ├── Search
│   │   │       │   │   └── Pagination
│   │   │       │   ├── BookDetails
│   │   │       │   │   └── SecureImage
│   │   │       │   ├── CreateItem
│   │   │       │   ├── EditItem
│   │   │       │   ├── UserManagement
│   │   │       │   ├── GroupManagement
│   │   │       │   ├── Workflow
│   │   │       │   ├── BatchImport
│   │   │       │   └── PDFViewer
│   │   │       ├── Login
│   │   │       └── Register
```

---

## Best Practices

### 1. Error Handling
Always wrap API calls in try-catch and show user feedback:
```typescript
try {
  const result = await apiCall();
  showToast("Success", "success");
} catch (error) {
  showToast("Operation failed", "error");
  console.error(error);
}
```

### 2. Loading States
Show loading indicators during async operations:
```typescript
const [loading, setLoading] = useState(false);

const fetchData = async () => {
  setLoading(true);
  try {
    const data = await api.get();
    setData(data);
  } finally {
    setLoading(false);
  }
};

return loading ? <Spinner /> : <Content />;
```

### 3. Authentication Headers
Always include auth token in protected requests:
```typescript
{
  headers: {
    'Authorization': localStorage.getItem('authToken'),
    'X-XSRF-TOKEN': csrfToken
  }
}
```

### 4. Type Safety
Define interfaces for all data structures:
```typescript
interface Item {
  id: string;
  name: string;
  metadata: Record<string, MetadataValue[]>;
}

interface MetadataValue {
  value: string;
  language?: string;
  authority?: string;
}
```

---

This documentation provides a complete overview of the UI architecture, components, and API integration patterns needed to recreate this DSpace React application.
