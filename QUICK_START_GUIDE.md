# Quick Start Guide: Dynamic Form Creation

## Overview
This guide will help you quickly understand and use the new dynamic form creation feature.

## What Changed?

### Before ❌
- Forms were hardcoded in `itemFormData.ts`
- Every collection used the same form fields
- Changes required code modifications

### After ✅
- Forms are fetched dynamically from the DSpace API
- Each collection can have different forms
- Configuration managed in DSpace backend

## How It Works

```
User navigates to Create Item
         ↓
API call: fetchWorkspaceItemsWithDefinition(collectionId)
         ↓
Get submission definition with sections
         ↓
For each submission-form section:
  ↓
  API call: fetchSubmissionFormConfig(configUrl)
  ↓
  Get field definitions (type, label, validation, etc.)
         ↓
Render forms dynamically based on configuration
         ↓
User fills form and submits
         ↓
API call: createItemDynamic(workspaceId, formData, sectionId)
         ↓
Item created successfully
```

## Key Files Modified

### 1. `src/api/item.ts`
**New Functions:**
- `fetchWorkspaceItemsWithDefinition()` - Gets workspace + form config
- `fetchSubmissionFormConfig()` - Gets detailed field definitions
- `createItemDynamic()` - Submits item with dynamic sections

### 2. `src/data/itemFormData.ts`
**New Types:**
- `DynamicFormField` - Field configuration from API
- `SubmissionFormConfig` - Complete form structure
- `SubmissionSection` - Section metadata
- `WorkspaceItemWithDefinition` - Full API response

### 3. `src/pages/Item/createItem.tsx`
**Major Changes:**
- Uses `useEffect` to fetch forms on mount
- `renderField()` function for dynamic rendering
- Supports multiple field types: onebox, date, dropdown, textarea
- Validates based on API configuration

## Testing the Feature

### 1. Start your DSpace backend
```bash
# Ensure DSpace is running on localhost:8080
```

### 2. Start the React app
```bash
cd react-dspace
npm start
```

### 3. Navigate to Create Item
```
http://localhost:3000/create-item?collectionId=YOUR_COLLECTION_ID
```

### 4. Expected Behavior
- Form fields load from API
- Fields match your collection's submission form
- Required fields are validated
- File upload works with PDF thumbnail generation

## API Endpoints Used

### 1. Create Workspace Item
```
POST /api/submission/workspaceitems?embed=item,sections,collection&owningCollection={collectionId}
Headers:
  - Authorization: Bearer {token}
  - X-XSRF-TOKEN: {csrfToken}
  - Content-Type: application/json
Body: {}
```

### 2. Get Form Configuration
```
GET /api/config/submissionforms/{formId}
Headers:
  - Authorization: Bearer {token}
  - X-XSRF-TOKEN: {csrfToken}
```

### 3. Submit Item Data
```
PATCH /api/submission/workspaceitems/{workspaceId}?embed=item
Headers:
  - Authorization: Bearer {token}
  - X-XSRF-TOKEN: {csrfToken}
  - Content-Type: application/json
Body: [
  {
    "op": "add",
    "path": "/sections/{sectionId}/{metadataField}",
    "value": [...]
  }
]
```

## Field Types Supported

| Type | Description | Component |
|------|-------------|-----------|
| `onebox` | Single-line text | TextField |
| `date` | Date picker | TextField type="date" |
| `dropdown` | Select from options | Select |
| `series` | Series/Report number | TextField |
| `textarea` | Multi-line text | TextField multiline |

## Common Issues & Solutions

### Issue: Forms not loading
**Solution:** 
- Check browser console for errors
- Verify DSpace backend is running
- Ensure authentication token is valid

### Issue: Fields not appearing
**Solution:**
- Check if collection has submission definition
- Verify section type is "submission-form"
- Ensure config URL is accessible

### Issue: Validation errors on submit
**Solution:**
- Fill all mandatory fields (marked with *)
- Check field format (especially dates)
- Review browser console for detailed errors

### Issue: File upload fails
**Solution:**
- Check file size limits
- Verify file type is allowed
- Ensure workspace ID is set

## Example: Creating an HR Record

```javascript
// Collection ID for HR
const collectionId = "0299652b-08bf-44fc-bc2a-a4822303bd26";

// Form loads with fields:
// - Employee Name (dc.employeename)
// - Employee ID (dc.employeecode)
// - Title (dc.title) - required
// - Date Created (dc.date.created) - required
// - etc.

// Fill form and submit
const formData = {
  "dc.title": "Employee Record - John Doe",
  "dc.employeename": "John Doe",
  "dc.employeecode": "EMP001",
  "dc.date.created": "2026-01-23",
  "dc.employeetype": "Full-time",
  "dc.departmentname": "Engineering"
};

// Upload file
const file = new File([pdfBlob], "employee-record.pdf");

// Submit
await submitForm();
```

## Extending the Feature

### Add New Field Type

1. Update `renderField()` in createItem.tsx:
```javascript
case 'your-new-type':
  return (
    <YourCustomComponent
      label={field.label}
      required={field.mandatory}
      onChange={(value) => handleChange(metadata, value)}
    />
  );
```

### Add Multi-Step Form

1. Track current step:
```javascript
const [currentStep, setCurrentStep] = useState(0);
```

2. Render only current section:
```javascript
const currentConfig = dynamicFormConfigs[currentStep];
```

3. Add navigation:
```javascript
<Button onClick={() => setCurrentStep(currentStep - 1)}>Previous</Button>
<Button onClick={() => setCurrentStep(currentStep + 1)}>Next</Button>
```

### Add Auto-Save

```javascript
useEffect(() => {
  const timer = setTimeout(() => {
    localStorage.setItem('draftItem', JSON.stringify(formData));
  }, 2000);
  
  return () => clearTimeout(timer);
}, [formData]);
```

## Next Steps

1. ✅ Test with different collections
2. ✅ Verify all field types work
3. ⏳ Implement controlled vocabularies for dropdowns
4. ⏳ Add multi-step form navigation
5. ⏳ Implement auto-save feature
6. ⏳ Add form validation feedback

## Resources

- [DYNAMIC_FORM_IMPLEMENTATION.md](./DYNAMIC_FORM_IMPLEMENTATION.md) - Detailed technical documentation
- [DYNAMIC_FORM_USAGE_EXAMPLES.js](./DYNAMIC_FORM_USAGE_EXAMPLES.js) - Code examples
- DSpace REST API Documentation: https://wiki.lyrasis.org/display/DSDOC7x/REST+API

## Support

If you encounter issues:
1. Check browser console for errors
2. Review API responses in Network tab
3. Verify DSpace backend logs
4. Check field configurations in DSpace admin panel

## Summary

The dynamic form feature provides:
- ✅ Flexible form configuration
- ✅ Backend-driven field definitions
- ✅ Support for multiple field types
- ✅ Validation based on API config
- ✅ Easy extensibility

You can now create items with forms that automatically adapt to your collection's submission requirements!
