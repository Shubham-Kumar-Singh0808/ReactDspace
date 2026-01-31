# API Documentation

This document provides comprehensive documentation for all APIs integrated in the React DSpace project.

## Table of Contents

1. [Authentication APIs](#authentication-apis)
2. [User Management APIs](#user-management-apis)
3. [Community APIs](#community-apis)
4. [Collection APIs](#collection-apis)
5. [Item APIs](#item-apis)
6. [Bitstream APIs](#bitstream-apis)
7. [Group APIs](#group-apis)
8. [Workflow APIs](#workflow-apis)
9. [Search APIs](#search-apis)
10. [Metadata APIs](#metadata-apis)
11. [Process APIs](#process-apis)
12. [Batch Import APIs](#batch-import-apis)
13. [Cart APIs](#cart-apis)
14. [Resource Policy APIs](#resource-policy-apis)
15. [Report APIs](#report-apis)

---

## Authentication APIs

### 1. Login

**Purpose**: Authenticate user with email and password

**Endpoint**: `POST /api/authn/login`

**Headers**:
```json
{
  "Content-Type": "application/x-www-form-urlencoded",
  "X-XSRF-TOKEN": "string"
}
```

**Payload**:
```json
{
  "user": "string (email)",
  "password": "string"
}
```

**Response**:
- **Status 200**: Login successful
  ```json
  {
    "headers": {
      "authorization": "Bearer <token>"
    }
  }
  ```
- **Status 401**: Invalid credentials
- **Status 403**: Access denied

---

### 2. Get Authentication Status

**Purpose**: Check if user is authenticated and get user UUID

**Endpoint**: `GET /api/authn/status`

**Headers**:
```json
{
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: User authenticated
  ```json
  {
    "authenticated": true,
    "_links": {
      "eperson": {
        "href": "string (URL containing user UUID)"
      }
    }
  }
  ```
- **Status 401**: Not authenticated

---

### 3. Logout

**Purpose**: Log out the current user

**Endpoint**: `POST /api/authn/logout`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string"
}
```

**Payload**: Empty object `{}`

**Response**:
- **Status 204**: Logout successful

---

### 4. Register User

**Purpose**: Send registration email to new user

**Endpoint**: `POST /api/eperson/registrations?accountRequestType=register`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string"
}
```

**Payload**:
```json
{
  "email": "string"
}
```

**Response**:
- **Status 201**: Registration email sent
  ```json
  {
    "success": true,
    "message": "Password reset link sent to your email."
  }
  ```

---

### 5. Forgot Password

**Purpose**: Send password reset link to user email

**Endpoint**: `POST /api/eperson/registrations?accountRequestType=register`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string"
}
```

**Payload**:
```json
{
  "email": "string"
}
```

**Response**:
- **Status 201**: Reset link sent
  ```json
  {
    "success": true,
    "message": "Password reset link sent to your email."
  }
  ```

---

### 6. Fetch User by Email (Token)

**Purpose**: Get user details using registration token

**Endpoint**: `GET /api/eperson/registrations/search/findByToken?token={token}`

**Response**:
- **Status 200**: User found
  ```json
  {
    "email": "string",
    "user": "string (UUID)",
    "type": "string"
  }
  ```

---

### 7. Reset Password

**Purpose**: Reset user password with token

**Endpoint**: `PATCH /api/eperson/epersons/{epersonId}?token={token}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string"
}
```

**Payload**:
```json
[
  {
    "op": "add",
    "path": "/password",
    "value": {
      "new_password": "string"
    }
  }
]
```

**Response**:
- **Status 201**: Password reset successful

---

### 8. Complete User Registration

**Purpose**: Create new user account with registration token

**Endpoint**: `POST /api/eperson/epersons?token={token}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string"
}
```

**Payload**:
```json
{
  "canLogIn": true,
  "email": "string",
  "requireCertificate": false,
  "password": "string",
  "metadata": {
    "eperson.firstname": [{ "value": "string" }],
    "eperson.lastname": [{ "value": "string" }],
    "eperson.phone": [{ "value": "string" }],
    "eperson.language": [{ "value": "en" }],
    "dspace.agreements.end-user": [{ "value": "true" }]
  }
}
```

**Response**:
- **Status 201**: User created successfully

---

### 9. Change Password

**Purpose**: Change password for authenticated user

**Endpoint**: `PATCH /api/eperson/epersons/{epersonId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "add",
    "path": "/password",
    "value": {
      "new_password": "string",
      "current_password": "string"
    }
  }
]
```

**Response**:
- **Status 200**: Password changed successfully

---

### 10. Fetch CSRF Token

**Purpose**: Get CSRF token for secure requests

**Endpoint**: `GET /api/security/csrf`

**Response**:
- **Status 200**: Token returned in headers
  ```json
  {
    "headers": {
      "dspace-xsrf-token": "string"
    }
  }
  ```

---

## User Management APIs

### 1. Get User List

**Purpose**: Fetch paginated list of users with search

**Endpoint**: `GET /api/eperson/epersons/search/byMetadata?page={page}&size={size}&query={query}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Query Parameters**:
- `page`: number (default: 0)
- `size`: number (default: 10)
- `query`: string (search term)

**Response**:
- **Status 200**: Users fetched
  ```json
  {
    "_embedded": {
      "epersons": [
        {
          "id": "string",
          "uuid": "string",
          "name": "string",
          "email": "string",
          "metadata": {
            "eperson.firstname": [{ "value": "string" }],
            "eperson.lastname": [{ "value": "string" }]
          }
        }
      ]
    },
    "page": {
      "size": 10,
      "totalElements": 100,
      "totalPages": 10,
      "number": 0
    }
  }
  ```

---

### 2. Add User

**Purpose**: Create a new user

**Endpoint**: `POST /api/eperson/epersons`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{
  "email": "string",
  "canLogIn": true,
  "requireCertificate": false,
  "metadata": {
    "eperson.firstname": [{ "value": "string" }],
    "eperson.lastname": [{ "value": "string" }],
    "eperson.phone": [{ "value": "string" }]
  }
}
```

**Response**:
- **Status 201**: User created
  ```json
  {
    "id": "string",
    "uuid": "string",
    "email": "string",
    "metadata": {}
  }
  ```

---

### 3. Get User by ID

**Purpose**: Fetch user details by UUID

**Endpoint**: `GET /api/eperson/epersons/{userId}`

**Headers**:
```json
{
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: User details
  ```json
  {
    "id": "string",
    "uuid": "string",
    "name": "string",
    "email": "string",
    "metadata": {
      "eperson.firstname": [{ "value": "string" }],
      "eperson.lastname": [{ "value": "string" }]
    }
  }
  ```

---

### 4. Update User

**Purpose**: Update user information

**Endpoint**: `PATCH /api/eperson/epersons/{userId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "replace",
    "path": "/metadata/eperson.firstname",
    "value": "string"
  },
  {
    "op": "replace",
    "path": "/metadata/eperson.lastname",
    "value": "string"
  },
  {
    "op": "replace",
    "path": "/email",
    "value": "string"
  }
]
```

**Response**:
- **Status 200**: User updated successfully

---

### 5. Delete User

**Purpose**: Remove a user from the system

**Endpoint**: `DELETE /api/eperson/epersons/{userId}`

**Headers**:
```json
{
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: User deleted successfully

---

## Community APIs

### 1. Fetch Communities

**Purpose**: Get all top-level communities

**Endpoint**: `GET /api/core/communities?topLevelCommunities=true`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Communities list
  ```json
  {
    "_embedded": {
      "communities": [
        {
          "id": "string",
          "uuid": "string",
          "name": "string",
          "metadata": {
            "dc.title": [{ "value": "string" }],
            "dc.description": [{ "value": "string" }]
          }
        }
      ]
    }
  }
  ```

---

### 2. Create Community

**Purpose**: Create a new top-level community

**Endpoint**: `POST /api/core/communities`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{
  "metadata": {
    "dc.title": [{ "value": "string" }],
    "dc.description": [{ "value": "string" }]
  }
}
```

**Response**:
- **Status 201**: Community created
  ```json
  {
    "id": "string",
    "uuid": "string",
    "name": "string",
    "metadata": {}
  }
  ```

---

### 3. Create Sub-Community

**Purpose**: Create a sub-community under a parent community

**Endpoint**: `POST /api/core/communities?parent={parentUuid}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{
  "name": "string",
  "metadata": {
    "dc.title": [{ "value": "string", "language": null, "authority": null, "confidence": -1 }],
    "dc.description": [{ "value": "string", "language": null, "authority": null, "confidence": -1 }]
  }
}
```

**Response**:
- **Status 201**: Sub-community created

---

### 4. Fetch Sub-Communities

**Purpose**: Get sub-communities of a parent community

**Endpoint**: `GET /api/core/communities/{parentUuid}/subcommunities?page={page}&size={size}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Sub-communities list
  ```json
  {
    "_embedded": {
      "subcommunities": []
    }
  }
  ```

---

### 5. Fetch Collections in Community

**Purpose**: Get all collections within a community

**Endpoint**: `GET /api/core/communities/{uuid}/collections`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Collections list
  ```json
  {
    "_embedded": {
      "collections": [
        {
          "id": "string",
          "uuid": "string",
          "name": "string"
        }
      ]
    }
  }
  ```

---

### 6. Update Community

**Purpose**: Update community title

**Endpoint**: `PATCH /api/core/communities/{uuid}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "replace",
    "path": "/metadata/dc.title",
    "value": {
      "value": "string",
      "language": null
    }
  }
]
```

**Response**:
- **Status 200**: Community updated

---

### 7. Delete Community

**Purpose**: Remove a community

**Endpoint**: `DELETE /api/core/communities/{uuid}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Community deleted

---

### 8. Search Communities

**Purpose**: Search communities with pagination

**Endpoint**: `GET /api/discover/search/objects?sort=dc.title,ASC&page={page}&size={size}&query={query}&dsoType=COMMUNITY`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Search results
  ```json
  {
    "_embedded": {
      "searchResult": {
        "_embedded": {
          "objects": []
        },
        "page": {
          "totalElements": 0
        }
      }
    }
  }
  ```

---

## Collection APIs

### 1. Fetch Collections

**Purpose**: Search and fetch collections

**Endpoint**: `GET /api/discover/search/objects?page={page}&size={size}&dsoType=COLLECTION`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Collections list
  ```json
  {
    "_embedded": {
      "searchResult": {
        "_embedded": {
          "objects": [
            {
              "_embedded": {
                "indexableObject": {
                  "uuid": "string",
                  "name": "string"
                }
              }
            }
          ]
        }
      }
    }
  }
  ```

---

### 2. Create Collection

**Purpose**: Create a new collection under a community

**Endpoint**: `POST /api/core/collections?parent={parentId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{
  "metadata": {
    "dc.title": [{ "value": "string" }],
    "dc.description": [{ "value": "string" }]
  }
}
```

**Response**:
- **Status 201**: Collection created
  ```json
  {
    "id": "string",
    "uuid": "string",
    "name": "string"
  }
  ```

---

### 3. Update Collection

**Purpose**: Update collection title

**Endpoint**: `PATCH /api/core/collections/{uuid}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "replace",
    "path": "/metadata/dc.title",
    "value": {
      "value": "string",
      "language": null
    }
  }
]
```

**Response**:
- **Status 200**: Collection updated

---

### 4. Delete Collection

**Purpose**: Remove a collection

**Endpoint**: `DELETE /api/core/collections/{uuid}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Collection deleted

---

## Item APIs

### 1. Create Workspace Item

**Purpose**: Create a workspace item in a collection

**Endpoint**: `POST /api/submission/workspaceitems?embed=item,sections,collection&owningCollection={collectionId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: Empty object `{}`

**Response**:
- **Status 201**: Workspace item created
  ```json
  {
    "id": "string",
    "_embedded": {
      "item": {},
      "collection": {}
    }
  }
  ```

---

### 2. Update Item Metadata

**Purpose**: Add metadata to workspace item

**Endpoint**: `PATCH /api/submission/workspaceitems/{itemId}?embed=item`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "add",
    "path": "/sections/traditionalpageone/{fieldName}",
    "value": [
      {
        "value": "string",
        "language": null,
        "authority": null,
        "display": "string",
        "confidence": -1,
        "place": 0,
        "otherInformation": null
      }
    ]
  }
]
```

**Response**:
- **Status 200**: Metadata updated

---

### 3. Add License to Item

**Purpose**: Grant license to workspace item

**Endpoint**: `PATCH /api/submission/workspaceitems/{itemId}?embed=item`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "add",
    "path": "/sections/license/granted",
    "value": "true"
  }
]
```

**Response**:
- **Status 200**: License granted

---

### 4. Fetch Item Details

**Purpose**: Get item information by UUID

**Endpoint**: `GET /api/core/items/{itemId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Item details
  ```json
  {
    "id": "string",
    "uuid": "string",
    "name": "string",
    "metadata": {
      "dc.title": [{ "value": "string" }],
      "dc.description": [{ "value": "string" }]
    }
  }
  ```

---

### 5. Fetch Item with Embeds

**Purpose**: Get item with thumbnail and access status

**Endpoint**: `GET /api/core/items/{id}?embed=thumbnail&embed=accessStatus`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "string"
}
```

**Response**:
- **Status 200**: Item with embedded data
  ```json
  {
    "id": "string",
    "uuid": "string",
    "metadata": {},
    "_embedded": {
      "thumbnail": {},
      "accessStatus": {}
    }
  }
  ```

---

### 6. Patch Item Metadata

**Purpose**: Update item metadata directly

**Endpoint**: `PATCH /api/core/items/{itemId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "replace",
    "path": "/metadata/{fieldName}",
    "value": [{ "value": "string" }]
  }
]
```

**Response**:
- **Status 200**: Item updated

---

### 7. Delete Item

**Purpose**: Remove an item

**Endpoint**: `DELETE /api/core/items/{uuid}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Item deleted

---

### 8. Get Owning Collection

**Purpose**: Fetch the collection that owns an item

**Endpoint**: `GET /api/core/items/{itemId}/owningCollection`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Collection details
  ```json
  {
    "id": "string",
    "name": "string"
  }
  ```

---

### 9. Create Workflow Item

**Purpose**: Submit workspace item to workflow

**Endpoint**: `POST /api/workflow/workflowitems?embed=item,sections,collection`

**Headers**:
```json
{
  "Content-Type": "text/uri-list",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: URI of workspace item
```
http://localhost:8080/server/api/submission/workspaceitems/{id}
```

**Response**:
- **Status 201**: Workflow item created

---

### 10. Get Item Bundles

**Purpose**: Fetch all bundles for an item

**Endpoint**: `GET /api/core/items/{id}/bundles?size=9999`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "string"
}
```

**Response**:
- **Status 200**: Bundles list
  ```json
  {
    "_embedded": {
      "bundles": [
        {
          "id": "string",
          "uuid": "string",
          "name": "string",
          "type": "string"
        }
      ]
    }
  }
  ```

---

### 11. Upload Image/File to Workspace Item

**Purpose**: Upload image or file directly to workspace item

**Endpoint**: `POST /api/submission/workspaceitems/{itemId}`

**Headers**:
```json
{
  "Content-Type": "multipart/form-data",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: FormData with file
```javascript
{
  "file": File
}
```

**Response**:
- **Status 200**: File uploaded
  ```json
  {
    "_links": {
      "self": {
        "href": "string (workspace item URL)"
      }
    }
  }
  ```

---

### 12. Fetch Submission Form Config

**Purpose**: Get submission form configuration

**Endpoint**: `GET {configUrl}` (from workspace item links)

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Form configuration
  ```json
  {
    "rows": [
      {
        "fields": [
          {
            "input-type": "string",
            "label": "string",
            "mandatory": "boolean",
            "repeatable": "boolean",
            "hints": "string",
            "selectableMetadata": [
              {
                "metadata": "string"
              }
            ]
          }
        ]
      }
    ]
  }
  ```

---

### 13. Get Bundle ID from Workspace Item

**Purpose**: Get the ORIGINAL bundle UUID from a workspace item

**Endpoint**: `GET /api/submission/workspaceitems/{workspaceId}?embed=item`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Workspace item with embedded item

Then fetch bundles:

**Endpoint**: `GET /api/core/items/{itemId}/bundles`

**Response**:
- **Status 200**: Returns bundles including ORIGINAL bundle

---

## Bitstream APIs

### 1. Fetch Bundle Bitstreams

**Purpose**: Get all bitstreams in a bundle

**Endpoint**: `GET /api/core/bundles/{bundleId}/bitstreams?page=0&size=100`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "string"
}
```

**Response**:
- **Status 200**: Bitstreams list
  ```json
  {
    "_embedded": {
      "bitstreams": [
        {
          "id": "string",
          "uuid": "string",
          "name": "string",
          "sizeBytes": 0,
          "checkSum": {
            "value": "string"
          },
          "_links": {
            "content": {
              "href": "string"
            }
          }
        }
      ]
    }
  }
  ```

---

### 2. Upload Bitstream

**Purpose**: Upload file to bundle

**Endpoint**: `POST /api/core/bundles/{bundleId}/bitstreams`

**Headers**:
```json
{
  "Content-Type": "multipart/form-data",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: FormData with file
```javascript
{
  "file": File
}
```

**Response**:
- **Status 201**: Bitstream uploaded
  ```json
  {
    "id": "string",
    "uuid": "string",
    "name": "string",
    "sizeBytes": 0
  }
  ```

---

### 3. Download Bitstream Content

**Purpose**: Download bitstream file

**Endpoint**: `GET /api/core/bitstreams/{bitstreamId}/content`

**Headers**:
```json
{
  "Accept": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: File content (binary)

---

### 4. Delete Bitstream

**Purpose**: Remove bitstream using PATCH operation

**Endpoint**: `PATCH /api/core/bitstreams`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "remove",
    "path": "/bitstreams/{bitstreamId}"
  }
]
```

**Response**:
- **Status 200**: Bitstream deleted

---

## Group APIs

### 1. Fetch Groups

**Purpose**: Get paginated list of groups with search

**Endpoint**: `GET /api/eperson/groups/search/byMetadata?page={page}&size={size}&query={query}&embed=object`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Groups list
  ```json
  {
    "_embedded": {
      "groups": [
        {
          "id": "string",
          "uuid": "string",
          "name": "string",
          "metadata": {
            "dc.description": [{ "value": "string" }]
          }
        }
      ]
    },
    "page": {
      "totalPages": 10
    }
  }
  ```

---

### 2. Create Group

**Purpose**: Create a new group

**Endpoint**: `POST /api/eperson/groups`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{
  "name": "string",
  "metadata": {
    "dc.description": [{ "value": "string" }]
  }
}
```

**Response**:
- **Status 201**: Group created

---

### 3. Fetch Group Members

**Purpose**: Get members of a group

**Endpoint**: `GET /api/eperson/groups/{groupId}/epersons?page={page}&size={size}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Group members
  ```json
  {
    "_embedded": {
      "epersons": []
    },
    "page": {
      "totalPages": 1
    }
  }
  ```

---

### 4. Fetch Non-Members

**Purpose**: Get users not in a group

**Endpoint**: `GET /api/eperson/epersons/search/isNotMemberOf?page={page}&size={size}&query={query}&group={groupId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Non-members list

---

### 5. Add Member to Group

**Purpose**: Add user to a group

**Endpoint**: `POST /api/eperson/groups/{groupId}/epersons`

**Headers**:
```json
{
  "Content-Type": "text/uri-list",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: URI of eperson
```
http://localhost:8080/server/api/eperson/epersons/{epersonId}
```

**Response**:
- **Status 201**: Member added

---

### 6. Remove Member from Group

**Purpose**: Remove user from a group

**Endpoint**: `DELETE /api/eperson/groups/{groupId}/epersons/{epersonId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Member removed

---

### 7. Update Group

**Purpose**: Update group name and description

**Endpoint**: `PATCH /api/eperson/groups/{groupId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "add",
    "path": "/metadata/dc.description",
    "value": "string"
  },
  {
    "op": "replace",
    "path": "/name",
    "value": "string"
  }
]
```

**Response**:
- **Status 200**: Group updated

---

### 8. Delete Group

**Purpose**: Remove a group

**Endpoint**: `DELETE /api/eperson/groups/{groupId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "string"
}
```

**Response**:
- **Status 204**: Group deleted

---

### 9. Fetch User Groups

**Purpose**: Get all groups a user belongs to

**Endpoint**: `GET /api/eperson/epersons/{userId}/groups`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Groups list

---

## Workflow APIs

### 1. Search Workflow Objects

**Purpose**: Search workflow items with filters

**Endpoint**: `GET /api/discover/search/objects?configuration=supervision&embed=thumbnail&embed=item/thumbnail&embed=accessStatus&embed=supervisionOrders`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Query Parameters**:
- `page`: number
- `size`: number
- `sort`: string
- `query`: string
- `f.{fieldName}`: filter values

**Response**:
- **Status 200**: Workflow objects
  ```json
  {
    "_embedded": {
      "searchResult": {
        "_embedded": {
          "objects": []
        },
        "page": {
          "totalElements": 0
        }
      }
    }
  }
  ```

---

### 1.5. Fetch Workflow Facet Values

**Purpose**: Get facet values for workflow filtering

**Endpoint**: `GET /api/discover/facets/{facetName}?configuration=supervision`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Query Parameters**:
- All search parameters
- `query`: string (optional)

**Response**:
- **Status 200**: Facet values
  ```json
  {
    "_embedded": {
      "values": [
        {
          "label": "string",
          "count": 0
        }
      ]
    }
  }
  ```

---

### 2. Get Workspace Item Collection

**Purpose**: Get collection of workspace item

**Endpoint**: `GET /api/submission/workspaceitems/{id}/collection`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "string"
}
```

**Response**:
- **Status 200**: Collection metadata

---

### 3. Delete Workspace Item

**Purpose**: Remove workspace item

**Endpoint**: `DELETE /api/submission/workspaceitems/{id}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Workspace item deleted

---

### 4. Get Resource Policies

**Purpose**: Fetch resource policies for an item

**Endpoint**: `GET /api/authz/resourcepolicies/search/resource?uuid={id}&embed=eperson&embed=group`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Resource policies
  ```json
  {
    "_embedded": {
      "resourcepolicies": [
        {
          "id": "string",
          "action": "string",
          "policyType": "string",
          "_embedded": {
            "group": {},
            "eperson": {}
          }
        }
      ]
    }
  }
  ```

---

### 5. Update Resource Policy Group

**Purpose**: Update group for a resource policy

**Endpoint**: `PUT /api/authz/resourcepolicies/{policyId}/group`

**Headers**:
```json
{
  "Content-Type": "text/uri-list",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: URI of group
```
http://localhost:8080/server/api/eperson/groups/{groupId}
```

**Response**:
- **Status 200**: Policy updated

---

### 6. Update Resource Policy Metadata

**Purpose**: Update resource policy action

**Endpoint**: `PATCH /api/authz/resourcepolicies/{policyId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "replace",
    "path": "/action",
    "value": "READ"
  }
]
```

**Response**:
- **Status 200**: Policy updated

---

### 7. Delete Resource Policy

**Purpose**: Remove a resource policy

**Endpoint**: `DELETE /api/authz/resourcepolicies/{id}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Policy deleted

---

### 8. Create Supervision Order

**Purpose**: Create supervision order for workflow item

**Endpoint**: `POST /api/core/supervisionorders?uuid={uuid}&group={group}&type={type}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: Empty object `{}`

**Response**:
- **Status 201**: Supervision order created

---

### 9. Add Resource Policy for EPerson

**Purpose**: Create resource policy for specific user

**Endpoint**: `POST /api/authz/resourcepolicies?resource={uuid}&eperson={selectedId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{
  "action": "READ",
  "policyType": "TYPE_CUSTOM"
}
```

**Response**:
- **Status 201**: Policy created

---

### 10. Add Resource Policy for Group

**Purpose**: Create resource policy for a group

**Endpoint**: `POST /api/authz/resourcepolicies?resource={uuid}&group={selectedId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{
  "action": "READ",
  "policyType": "TYPE_CUSTOM"
}
```

**Response**:
- **Status 201**: Policy created

---

## Search APIs

### 1. Search Objects

**Purpose**: Search items with filters and pagination

**Endpoint**: `GET /api/discover/search/objects?configuration=default&dsoType=item&scope={scope}&embed=thumbnail&embed=item/thumbnail`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Query Parameters**:
- `page`: number
- `size`: number
- `sort`: string (e.g., "score,DESC")
- `query`: string (search term)
- `scope`: string (community/collection UUID)
- `f.{fieldName}`: filter values with operator (e.g., "value,equals")
- Advanced filters: `f.{fieldName}=value,operator`
  - Operators: `equals`, `contains`, `authority`, `notequals`, `notcontains`, `notauthority`
  - Date ranges: `f.dateIssued=[2023-01-01 TO 2023-12-31],equals`

**Response**:
- **Status 200**: Search results
  ```json
  {
    "_embedded": {
      "searchResult": {
        "_embedded": {
          "objects": [
            {
              "_embedded": {
                "indexableObject": {
                  "uuid": "string",
                  "metadata": {}
                },
                "thumbnail": {}
              }
            }
          ]
        },
        "page": {
          "totalElements": 0
        }
      }
    }
  }
  ```

---

### 2. Fetch Facet Values

**Purpose**: Get facet values for filtering

**Endpoint**: `GET /api/discover/facets/{facetName}?configuration=default&dsoType=item&scope={scope}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
``` from search objects endpoint
- `page`: number (facet page)
- `size`: number (facet size, default 5)
- `prefix`: string (for autocomplete/search within facet)

**Common Facet Names**:
- `author` - Authors
- `subject` - Subjects
- `dateIssued` - Issue dates
- `has_content_in_original_bundle` - Has files (true/false)
- Custom metadata fields

**Response**:
- **Status 200**: Facet values
  ```json
  {
    "_embedded": {
      "values": [
        {
          "label": "string",
          "count (Registries)": 0
        }
      ]
    },
    "page": {
      "size": 5,
      "totalPages": 10,
      "totalElements": 50,
      "number": 0
    }
  }
  ```

---

### 3. Fetch All Facets

**Purpose**: Get all facet categories with their values

**Note**: This is typically done by calling `Fetch Facet Values` for each facet type in parallel

**Facet Types Used**:
- Multiple calls to `/api/discover/facets/{facetName}` for different facet categories
- Results are combined client-side ]
    }
  }
  ```

---

## Metadata APIs

### 1. Fetch Metadata Schemas

**Purpose**: Get all metadata schemas

**Endpoint**: `GET /api/core/metadataschemas?page={page}&size={size}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Schemas list
  ```json
  {
    "_embedded": {
      "metadataschemas": [
        {
          "id": 0,
          "prefix": "dc",
          "namespace": "http://dublincore.org/documents/dcmi-terms/",
          "type": "metadataschema"
        }
      ]
    },
    "page": {
      "totalPages": 1
    }
  }
  ```

---

### 2. Add Metadata Schema

**Purpose**: Create new metadata schema

**Endpoint**: `POST /api/core/metadataschemas`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{
  "prefix": "string",
  "namespace": "string"
}
```

**Response**:
- **Status 201**: Schema created

---

### 3. Delete Metadata Schema

**Purpose**: Remove metadata schema

**Endpoint**: `DELETE /api/core/metadataschemas/{id}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Schema deleted

---

### 4. Fetch Metadata Fields

**Purpose**: Get metadata fields for a schema

**Endpoint**: `GET /api/core/metadatafields/search/byFieldName?page={page}&size={size}&schema={schemaName}&query={query}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Metadata fields
  ```json
  {
    "_embedded": {
      "metadatafields": [
        {
          "id": 0,
          "element": "string",
          "qualifier": "string",
          "scopeNote": "string",
          "_embedded": {
            "schema": {
              "prefix": "dc"
            }
          }
        }
      ]
    },
    "page": {
      "totalPages": 1
    }
  }
  ```

---

### 5. Add Metadata Field

**Purpose**: Create new metadata field

**Endpoint**: `POST /api/core/metadatafields?schemaId={schemaId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
{

### 7. Fetch Metadata Fields for DC Schema

**Purpose**: Get all metadata fields for Dublin Core schema with enhanced filtering

**Endpoint**: `GET /api/core/metadatafields/search/byFieldName?page={page}&size={size}&schema=dc&query={query}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Metadata fields with total count
  ```json
  {
    "_embedded": {
      "metadatafields": []
    },
    "page": {
      "totalElements": 100,
      "totalPages": 10
    }
  }
  ```

---
  "element": "string",
  "qualifier": "string",
  "scopeNote": "string"
}
```

**Response**:
- **Status 201**: Field created

---

### 6. Delete Metadata Field

**Purpose**: Remove metadata field

**Endpoint**: `DELETE /api/core/metadatafields/{id}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Field deleted

---

## Process APIs

### 1. Download Process File

**Purpose**: Download a file from a process

**Endpoint**: First get short-lived token, then download file

**Step 1 - Get Token**: `POST /api/authn/shortlivedtokens`

**Step 2 - Download**: `GET {file._links.content.href}?authentication-token={token}`

**Headers for Download**:
```json
{
  "Accept": "*/*"
}
```

**Response**:
- **Status 200**: File content (binary)

---

### 2. Fetch Failed Processes

**Purpose**: Get list of failed processes

**Endpoint**: `GET /api/system/processes/search/byProperty?page={page}&size={size}&sort=endTime,ASC&processStatus=FAILED`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```
3. Fetch Running Processes

**Purpose**: Get currently running processes

**Endpoint**: `GET /api/system/processes/search/byProperty?page=0&size=5&sort=creationTime,DESC&processStatus=RUNNING`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Running processes

---

### 4. Fetch Scheduled Processes

**Purpose**: Get scheduled processes

**Endpoint**: `GET /api/system/processes/search/byProperty?page={page}&size={size}&sort=creationTime,ASC&processStatus=SCHEDULED`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Scheduled processes

---

### 5. Fetch Completed Processes

**Purpose**: Get completed processes

**Endpoint**: `GET /api/system/processes/search/byProperty?page={page}&size={size}&sort=creationTime,DESC&processStatus=COMPLETED`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Completed processes

---

### 6

### 4. Fetch Completed Processes

**Purpose**: Get completed processes

**Endpoint**: `GET /api/system/processes/search/byProperty?page={page}&size={size}&sort=creationTime,DESC&processStatus=COMPLETED`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Completed processes

---

### 5. Get Process Detail

**Purpose**: Get detailed information about a process

**Endpoint**: `GET /api/system/processes/{id}?embed=files`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Process details
  ```json
  {
    "processId": 0,
    "scriptName": "string",
    "userId": "string",
    "startTime": "string",
    "endTime": "string",
    "creationTime": "string",
    "processStatus": "string",
    "type": "string",
    "parameters": [
      {
        "name": "string",
        "value": "string"
      }
    ],
    "_links": {
      "files": { "href": "string" },
      "output": { "href": "string" }
    },
    "_embedded": {
      "files": {
        "_embedded": {
          "files": []
        }
      }
    }
  }
  ```

---

### 7. Delete Process

**Purpose**: Remove a process

**Endpoint**: `DELETE /api/system/processes/{processId}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 204**: Process deleted

---

### 8. Get Short-Lived Token

**Purpose**: Generate temporary token for file downloads

**Endpoint**: `POST /api/authn/shortlivedtokens`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: Empty object `{}`

**Response**:
- **Status 200**: Token generated
  ```json
  {
    "token": "string"
  }
  ```

---

### 9. Get Process Output

**Purpose**: Fetch process log output

**Endpoint**: `GET /api/system/processes/{processId}/output`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Output metadata with content link
  ```json
  {
    "_links": {
      "content": {
        "href": "string (URL to log content)"
      }
    }
  }
  ```

Then fetch content:

**Endpoint**: `GET {contentUrl}?authentication-token={shortLivedToken}`

**Headers**:
```json
{
  "Accept": "text/plain"
}
```

**Response**:
- **Status 200**: Log file content (text/plain)

---

## Batch Import APIs

### 1. Upload Batch Import

**Purpose**: Upload ZIP file for batch import

**Endpoint**: `POST /api/system/scripts/import/processes`

**Headers**:
```json
{
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**: FormData
```javascript
{
  "properties": JSON.stringify([
    { "name": "--add" },
    { "name": "--zip", "value": "filename.zip" },
    { "name": "--collection", "value": "collectionUUID" }
  ]),
  "file": File
}
```

**Response**:
- **Status 201**: Import process created
  ```json
  {
    "processId": 0,
    "scriptName": "import",
    "processStatus": "SCHEDULED"
  }
  ```

---

## Cart APIs

### 1. Update User Cart

**Purpose**: Add bitstream to user's cart

**Endpoint**: `PATCH /api/eperson/epersons/{userID}`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

**Payload**:
```json
[
  {
    "op": "add",
    "path": "/metadata/eperson.cart",
    "value": "bitstreamUUID"
  }
]
```

**Response**:
- **Status 200**: Cart updated

---

## Report APIs

### 1. Get Item Report

**Purpose**: Fetch community item report

**Endpoint**: `GET /api/report/community`

**Headers**:
```json
{
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Report data
  ```json
  {
    "communities": [
      {
        "name": "string",
        "itemCount": 0,
        "collections": []
      }
    ]
  }
  ```

---

## Access Management APIs

### 1. Fetch Communities (Access)

**Purpose**: Get communities for access management

**Endpoint**: `GET /api/core/communities`

**Headers**:
```json
{
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "string"
}
```

**Response**:
- **Status 200**: Communities list
  ```json
  {
    "_embedded": {
      "communities": []
    }
  }
  ```

---

### 2. Fetch Collections by Community

**Purpose**: Get collections within a community

**Endpoint**: `GET /api/core/communities/{communityId}/collections`

**Headers**:
```json
{
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "string"
}
```

**Response**:
- **Status 200**: Collections list
  ```json
  {
    "_embedded": {
      "collections": []
    }
  }
  ```

---

### 3. Fetch Groups List

**Purpose**: Get all groups

**Endpoint**: `GET /api/eperson/groups`

**Headers**:
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"
}
```

**Response**:
- **Status 200**: Groups list
  ```json
  {
    "_embedded": {
      "groups": []
    },
    "page": {
      "totalPages": 1
    }
  }
  ```

---

## Error Codes

All APIs may return the following error codes:

- **400**: Bad Request - Invalid request format
- **401**: Unauthorized - Authentication required
- **403**: Forbidden - Insufficient permissions
- **404**: Not Found - Resource not found
- **422**: Unprocessable Entity - Invalid data (e.g., parent community doesn't exist)
- **500**: Internal Server Error - Server-side error

---

## Common Request Headers

### Required for Authenticated Requests
```json
{
  "Authorization": "Bearer <token>",
  "X-XSRF-TOKEN": "string"
}
```

### For POST/PATCH/PUT Requests
```json
{
  "Content-Type": "application/json",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

### For File Uploads
```json
{
  "Content-Type": "multipart/form-data",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

### For URI List Requests
```json
{
  "Content-Type": "text/uri-list",
  "X-XSRF-TOKEN": "string",
  "Authorization": "Bearer <token>"
}
```

---

## Authentication Flow

1. **Fetch CSRF Token**: `GET /api/security/csrf`
2. **Login**: `POST /api/authn/login` with CSRF token
3. **Store Auth Token**: Save from response headers
4. **Use Tokens**: Include both tokens in subsequent requests
5. **Check Status**: `GET /api/authn/status` to verify authentication
6. **Logout**: `POST /api/authn/logout` when done

---

## Pagination

Most list endpoints support pagination with query parameters:

- `page`: Page number (0-indexed)
- `size`: Items per page
- Example: `?page=0&size=20`

Response includes:
```json
{
  "page": {
    "size": 20,
    "totalElements": 100,
    "totalPages": 5,
    "number": 0
  }
}
```

---

## Filtering and Search

### Basic Search
Add `query` parameter: `?query=searchTerm`

### Advanced Filters
Use `f.{fieldName}` with operator:
- `f.author=Smith,equals`
- `f.dateIssued=[2023-01-01 TO 2023-12-31],equals`
- `f.subject=Science,contains`

### Sorting
Use `sort` parameter: `?sort=dc.title,ASC` or `?sort=score,DESC`

---

## Embedded Resources

Many endpoints support `embed` parameter to include related resources:
- `?embed=item`
- `?embed=thumbnail`
- `?embed=accessStatus`
- `?embed=item,sections,collection` (multiple)

---

## Base URL Configuration

All API endpoints use the base URL configured in `siteConfig.apiEndpoint`. 

Example: `http://localhost:8080/server`

Full endpoint: `{baseURL}/api/core/items/{id}`

---

## Notes

1. **CSRF Token**: Required for all state-changing operations (POST, PATCH, PUT, DELETE)
2. **Authorization Token**: Required for authenticated endpoints
3. **withCredentials**: Set to `true` for cookie-based authentication
4. **File Downloads**: Use short-lived tokens for secure bitstream downloads
5. **Error Handling**: All errors redirect to appropriate error pages based on status code

---

## Version

This documentation is for DSpace 7.x REST API integration.

Last Updated: January 25, 2026
