# Dynamic Form Implementation for Item Creation

This document explains the implementation of dynamic form generation for creating items in the DSpace React application.

## Overview

The item creation form now dynamically fetches form configurations from the DSpace backend API instead of using hardcoded form fields. This allows the form to adapt to different collection types and submission workflows.

## Implementation Details

### 1. API Functions (src/api/item.ts)

#### `fetchWorkspaceItemsWithDefinition(collectionId: string)`
- Fetches workspace items along with submission definition data
- Returns the complete workspace item object including embedded submission definitions and sections
- **API Endpoint:** `POST /api/submission/workspaceitems?embed=item,sections,collection&owningCollection={collectionId}`

#### `fetchSubmissionFormConfig(configUrl: string)`
- Fetches the detailed form configuration for a specific submission section
- Takes the config URL from the section's `_links.config.href`
- Returns form fields, input types, validation rules, and metadata mappings
- **API Endpoint:** Dynamic URL like `/api/config/submissionforms/traditionalpageone`

#### `createItemDynamic(itemId, formData, sectionId)`
- Creates/updates an item with dynamic section support
- Automatically maps form fields to the correct section (e.g., 'traditionalpageone', 'traditionalpagetwo')
- Handles array values for repeatable fields
- Grants license automatically upon successful submission

### 2. Type Definitions (src/data/itemFormData.ts)

New TypeScript interfaces added:

```typescript
- SelectableMetadata: Defines metadata fields and controlled vocabularies
- FieldInput: Input type configuration
- DynamicFormField: Complete field definition with validation, hints, and metadata
- FormRow: Groups multiple fields in a row
- SubmissionFormConfig: Complete form configuration from API
- SubmissionSection: Section information from submission definition
- SubmissionDefinition: Embedded submission workflow definition
- WorkspaceItemWithDefinition: Complete workspace item response
```

### 3. Component Updates (src/pages/Item/createItem.tsx)

#### State Management
- `dynamicFormConfigs`: Array of form configurations fetched from API
- `formSections`: Array of submission sections
- `isLoadingForms`: Loading state for form initialization
- `currentSectionId`: Tracks the active form section

#### Form Initialization Flow

1. **Component Mount:** Calls `fetchWorkspaceItemsWithDefinition(collectionId)`
2. **Parse Response:** Extracts submission definition and sections
3. **Filter Sections:** Identifies sections with type `submission-form`
4. **Fetch Configurations:** Calls `fetchSubmissionFormConfig()` for each section
5. **Render Forms:** Dynamically renders fields based on configuration

#### Field Rendering

The `renderField()` function handles different input types:

- **onebox**: Standard text input
- **date**: HTML5 date picker
- **dropdown**: Select dropdown with controlled vocabulary
- **series**: Series/report number input
- **textarea**: Multi-line text area
- **repeatable fields**: Add/remove multiple values

#### Form Submission

1. Validates all mandatory fields from dynamic configuration
2. Uploads file (if selected) and generates PDF thumbnail
3. Calls `createItemDynamic()` with form data
4. Creates workflow item
5. Redirects to admin search

## API Response Structure

### Workspace Items API Response

```json
{
  "id": 932,
  "errors": [...],
  "sections": {...},
  "_embedded": {
    "submissionDefinition": {
      "_embedded": {
        "sections": {
          "_embedded": {
            "sections": [
              {
                "id": "traditionalpageone",
                "sectionType": "submission-form",
                "_links": {
                  "config": {
                    "href": "http://localhost:8080/server/api/config/submissionforms/traditionalpageone"
                  }
                }
              }
            ]
          }
        }
      }
    }
  }
}
```

### Form Configuration API Response

```json
{
  "id": "traditionalpageone",
  "rows": [
    {
      "fields": [
        {
          "input": { "type": "onebox" },
          "label": "Title",
          "mandatory": true,
          "repeatable": false,
          "hints": "Enter the main title",
          "selectableMetadata": [
            {
              "metadata": "dc.title",
              "label": null,
              "closed": false
            }
          ]
        }
      ]
    }
  ]
}
```

## Usage

### Creating an Item

1. Navigate to the item creation page with a collection ID
2. The form automatically fetches and displays fields for that collection
3. Fill in all mandatory fields (marked with asterisk)
4. Upload a file
5. Submit the form

### Adding Support for New Field Types

To add support for a new input type:

1. Add a case in the `renderField()` function
2. Map the input type to appropriate Material-UI component
3. Handle value changes with `handleChange(metadata, value, repeatable)`

## Benefits

1. **Dynamic Configuration**: Forms adapt to different collections without code changes
2. **Backend Driven**: Form structure defined in DSpace backend configuration
3. **Validation**: Mandatory field validation based on API configuration
4. **Extensible**: Easy to add new field types
5. **Maintainable**: Single source of truth for form definitions

## Testing

Test the implementation with different collections:

```bash
# Test with HR collection
curl -X POST 'http://localhost:8080/server/api/submission/workspaceitems?embed=item,sections,collection&owningCollection=0299652b-08bf-44fc-bc2a-a4822303bd26' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'X-XSRF-TOKEN: YOUR_CSRF_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

## Troubleshooting

### Forms not loading
- Check browser console for API errors
- Verify authentication token is valid
- Ensure collection ID is correct

### Fields not appearing
- Verify submission definition has `submission-form` sections
- Check if config URL is accessible
- Review API response structure

### Validation errors
- Check mandatory fields in form configuration
- Ensure field names match metadata schema
- Verify data format (especially for dates)

## Future Enhancements

1. **Controlled Vocabularies**: Fetch dropdown options from API
2. **Multi-Section Support**: Better handling of multiple form pages
3. **Field Dependencies**: Show/hide fields based on other field values
4. **Auto-save**: Periodically save draft items
5. **Progress Indicator**: Show completion status across sections
