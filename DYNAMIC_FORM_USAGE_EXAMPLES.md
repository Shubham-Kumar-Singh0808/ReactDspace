# Dynamic Form Usage Examples

This document provides practical examples for using the dynamic form creation feature.

## Table of Contents
1. [API Flow Example](#api-flow-example)
2. [Adding Custom Field Types](#adding-custom-field-types)
3. [Handling Repeatable Fields](#handling-repeatable-fields)
4. [Field Validation](#field-validation)
5. [Controlled Vocabularies](#controlled-vocabularies)
6. [Multi-Section Forms](#multi-section-forms)
7. [Complete Submission Workflow](#complete-submission-workflow)
8. [Testing Different Collections](#testing-different-collections)
9. [Error Handling](#error-handling)
10. [Custom Hooks](#custom-hooks)

---

## 1. API Flow Example

### Step 1: Initialize workspace and fetch form configuration

```javascript
const collectionId = "0299652b-08bf-44fc-bc2a-a4822303bd26"; // HR Collection

// This call creates a workspace item and returns submission definition
const workspaceData = await fetchWorkspaceItemsWithDefinition(collectionId);
```

**Response structure:**

```json
{
  "id": 932,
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
              },
              {
                "id": "traditionalpagetwo",
                "sectionType": "submission-form",
                "_links": {
                  "config": {
                    "href": "http://localhost:8080/server/api/config/submissionforms/traditionalpagetwo"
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

### Step 2: Fetch form configuration for each section

```javascript
const formConfig = await fetchSubmissionFormConfig(
  "http://localhost:8080/server/api/config/submissionforms/traditionalpageone"
);
```

**Response structure:**

```json
{
  "id": "traditionalpageone",
  "name": "traditionalpageone",
  "rows": [
    {
      "fields": [
        {
          "input": { "type": "onebox" },
          "label": "Title",
          "mandatory": true,
          "repeatable": false,
          "hints": "Enter the main title of the item.",
          "selectableMetadata": [
            {
              "metadata": "dc.title",
              "label": null,
              "closed": false
            }
          ]
        }
      ]
    },
    {
      "fields": [
        {
          "input": { "type": "date" },
          "label": "Date Created",
          "mandatory": true,
          "repeatable": false,
          "selectableMetadata": [
            {
              "metadata": "dc.date.created",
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

### Step 3: Render fields dynamically

```javascript
formConfig.rows.forEach((row, rowIndex) => {
  row.fields.forEach((field, fieldIndex) => {
    // Render based on field.input.type
    switch (field.input.type) {
      case 'onebox':
        // Render TextField
        break;
      case 'date':
        // Render Date Picker
        break;
      case 'dropdown':
        // Render Select with options
        break;
    }
  });
});
```

### Step 4: Submit form data

```javascript
const formData = {
  "dc.title": "Employee Record - John Doe",
  "dc.date.created": "2026-01-23",
  "dc.employeename": "John Doe",
  "dc.employeecode": "EMP12345"
};

await createItemDynamic(workspaceId, formData, "traditionalpageone");
```

---

## 2. Adding Custom Field Types

To add a new custom field type, update the `renderField` function:

```jsx
const renderField = (field, sectionId, rowIndex, fieldIndex) => {
  const metadata = field.selectableMetadata[0]?.metadata;
  
  switch (field.input.type) {
    // Existing types: onebox, date, dropdown, etc.
    
    case 'custom-autocomplete':
      return (
        <Autocomplete
          options={field.selectableMetadata}
          getOptionLabel={(option) => option.label}
          onChange={(e, value) => handleChange(metadata, value, field.repeatable)}
          renderInput={(params) => (
            <TextField
              {...params}
              label={field.label}
              required={field.mandatory}
              helperText={field.hints}
            />
          )}
        />
      );
    
    case 'custom-file-uploader':
      return (
        <FileUploader
          label={field.label}
          accept={field.input.accept}
          onChange={(file) => handleChange(metadata, file, field.repeatable)}
        />
      );
    
    default:
      return <TextField {...defaultProps} />;
  }
};
```

---

## 3. Handling Repeatable Fields

Repeatable fields allow multiple values for the same metadata field.

### Field Configuration

```json
{
  "input": { "type": "onebox" },
  "label": "Author",
  "mandatory": false,
  "repeatable": true,
  "selectableMetadata": [
    { "metadata": "dc.contributor.author" }
  ]
}
```

### Form Data Structure

```javascript
const formData = {
  "dc.contributor.author": [
    "John Doe",
    "Jane Smith",
    "Bob Wilson"
  ]
};
```

### Add Value to Repeatable Field

```javascript
handleChange("dc.contributor.author", "New Author", true);
```

### Remove Value from Repeatable Field

```javascript
handleRemoveRepeatableField("dc.contributor.author", 1); // Removes "Jane Smith"
```

---

## 4. Field Validation

### Mandatory Field Validation

```javascript
// Extract all mandatory fields
const mandatoryFields = [];
dynamicFormConfigs.forEach(config => {
  config.rows.forEach(row => {
    row.fields.forEach(field => {
      if (field.mandatory) {
        const metadata = field.selectableMetadata[0]?.metadata;
        mandatoryFields.push(metadata);
      }
    });
  });
});

// Check for missing fields
const missingFields = mandatoryFields.filter(field => !formData[field]);

if (missingFields.length > 0) {
  showToast(`Please fill required fields: ${missingFields.join(', ')}`, "error");
  return;
}
```

---

## 5. Controlled Vocabularies

Dropdown fields with controlled vocabulary:

### Field Configuration

```json
{
  "input": { "type": "dropdown" },
  "label": "Type",
  "mandatory": true,
  "selectableMetadata": [
    {
      "metadata": "dc.type",
      "controlledVocabulary": "common_types",
      "closed": true
    }
  ]
}
```

### Fetching Vocabulary Values

To fetch vocabulary values:

1. Extract `controlledVocabulary` from field
2. Call API: `GET /api/submission/vocabularies/{vocabularyName}/entries`
3. Populate dropdown options

```javascript
const fetchVocabulary = async (vocabularyName) => {
  const response = await axios.get(
    `${siteConfig.apiEndpoint}/api/submission/vocabularies/${vocabularyName}/entries`
  );
  return response.data;
};
```

---

## 6. Multi-Section Forms

Handle multiple form sections (pages):

```javascript
// State for tracking current section
const [currentSectionIndex, setCurrentSectionIndex] = useState(0);

// Navigate between sections
const handleNext = () => {
  if (currentSectionIndex < dynamicFormConfigs.length - 1) {
    setCurrentSectionIndex(currentSectionIndex + 1);
  }
};

const handlePrevious = () => {
  if (currentSectionIndex > 0) {
    setCurrentSectionIndex(currentSectionIndex - 1);
  }
};

// Render current section only
const currentFormConfig = dynamicFormConfigs[currentSectionIndex];
```

---

## 7. Complete Submission Workflow

Full workflow from start to finish:

```javascript
const submitItem = async () => {
  try {
    setLoading(true);
    
    // 1. Upload file (generates thumbnail for PDFs)
    const uploadedFileUri = await InsertImage(workspaceId, selectedFile);
    
    // 2. Submit metadata
    const primarySectionId = formSections[0].id;
    await createItemDynamic(workspaceId, formData, primarySectionId);
    
    // 3. Create workflow item (submits for review)
    await createWorkflowItem(uploadedFileUri);
    
    // 4. Show success message
    showToast("Item submitted successfully!", "success");
    
    // 5. Redirect to search
    navigate('/adminSearch');
    
  } catch (error) {
    showToast("Submission failed", "error");
  } finally {
    setLoading(false);
  }
};
```

---

## 8. Testing Different Collections

Test with different collections to see different forms:

```javascript
// HR Collection
const hrCollectionId = "0299652b-08bf-44fc-bc2a-a4822303bd26";

// Medical Records Collection (example)
const medicalCollectionId = "abc123-456def-789ghi";

// Each collection can have different submission definitions
// and therefore different form configurations
```

---

## 9. Error Handling

Handle various error scenarios:

```javascript
try {
  const workspaceData = await fetchWorkspaceItemsWithDefinition(collectionId);
} catch (error) {
  if (error.response?.status === 401) {
    // User not authenticated
    showToast("Please login to continue", "error");
    navigate('/login');
  } else if (error.response?.status === 403) {
    // User doesn't have permission
    showToast("You don't have permission to create items in this collection", "error");
  } else if (error.response?.status === 404) {
    // Collection not found
    showToast("Collection not found", "error");
  } else {
    // Generic error
    showToast("Failed to load form", "error");
  }
}
```

---

## 10. Custom Hooks (Future Enhancement)

Extract form logic into a custom hook:

```javascript
const useDynamicForm = (collectionId) => {
  const [formConfigs, setFormConfigs] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadForm = async () => {
      const workspace = await fetchWorkspaceItemsWithDefinition(collectionId);
      const sections = workspace._embedded.submissionDefinition._embedded.sections._embedded.sections;
      const configs = await Promise.all(
        sections.map(s => fetchSubmissionFormConfig(s._links.config.href))
      );
      setFormConfigs(configs);
      setLoading(false);
    };
    
    loadForm();
  }, [collectionId]);
  
  return { formConfigs, formData, setFormData, loading };
};

// Usage:
const { formConfigs, formData, setFormData, loading } = useDynamicForm(collectionId);
```

---

## Quick Reference

### Available Field Input Types

| Type | Description | Component |
|------|-------------|-----------|
| `onebox` | Single-line text | TextField |
| `date` | Date picker | TextField[type=date] |
| `dropdown` | Select dropdown | Select |
| `series` | Series/report number | TextField |
| `textarea` | Multi-line text | TextField[multiline] |

### Key Functions

- `fetchWorkspaceItemsWithDefinition(collectionId)` - Initialize workspace
- `fetchSubmissionFormConfig(configUrl)` - Get form fields
- `createItemDynamic(workspaceId, formData, sectionId)` - Submit item
- `InsertImage(workspaceId, file)` - Upload file
- `createWorkflowItem(uri)` - Submit for review

### Common Patterns

```javascript
// Check if field is mandatory
if (field.mandatory) { /* ... */ }

// Check if field is repeatable
if (field.repeatable) { /* ... */ }

// Get metadata field name
const metadata = field.selectableMetadata[0]?.metadata;

// Get field hints/help text
const helpText = field.hints;
```
