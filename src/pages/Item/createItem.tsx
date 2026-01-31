import React, { useEffect, useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { Box, IconButton, MenuItem, Select, Typography, FormControl, InputLabel } from "@mui/material";
import { ArrowDropUp, ArrowDropDown } from "@mui/icons-material";
import { 
    CreateItemProps, 
    DynamicFormField, 
    SubmissionFormConfig,
    SubmissionSection,
    WorkspaceItemWithDefinition 
} from "../../data/itemFormData";
import { 
    createItem,
    createItemDynamic,
    createWorkflowItem, 
    fetchWorkspaceItems, 
    fetchWorkspaceItemsWithDefinition,
    fetchSubmissionFormConfig,
    InsertImage,
    getBundleIdFromWorkspace
} from "../../api/item";
import { uploadFileToBundleDirectly } from "../../api/bitstream";
import Loader from "../loader/loader";
import { showToast } from "../../contexts/ToastProvider";
import { useSearchParams } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.entry";

const CreateItem: React.FC<CreateItemProps> = ({ collectionId }) => {
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [loading, setLoading] = useState(false);
    const [fileUris, setFileUris] = useState<string[]>([]);
    const [searchParams, setSearchParams] = useSearchParams();
    const [workspaceId, setWorkspaceId] = useState<string | undefined>(
        searchParams.get('workspaceId') || undefined
    );
    const [dynamicFormConfigs, setDynamicFormConfigs] = useState<SubmissionFormConfig[]>([]);
    const [formSections, setFormSections] = useState<SubmissionSection[]>([]);
    const [isLoadingForms, setIsLoadingForms] = useState(true);
    const [currentSectionId, setCurrentSectionId] = useState<string>("");
    const navigate = useNavigate();
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

    // Fetch workspace items and form configurations
    useEffect(() => {
        const initializeForm = async () => {
            try {
                setIsLoadingForms(true);
                
                // Fetch workspace item with submission definition
                const workspaceData: WorkspaceItemWithDefinition = await fetchWorkspaceItemsWithDefinition(collectionId);
                
                if (!workspaceData || !workspaceData.id) {
                    console.error("Workspace ID is undefined.");
                    return;
                }
                
                const workspaceIdStr = workspaceData.id.toString();
                setWorkspaceId(workspaceIdStr);
                searchParams.set('workspaceId', workspaceIdStr);
                setSearchParams(searchParams);

                // Extract submission-form sections
                const sections = workspaceData._embedded?.submissionDefinition?._embedded?.sections?._embedded?.sections || [];
                const formSections = sections.filter(
                    (section: SubmissionSection) => section.sectionType === 'submission-form' && section._links?.config?.href
                );
                
                setFormSections(formSections);

                // Fetch form configurations for each section
                const formConfigPromises = formSections.map((section: SubmissionSection) => 
                    fetchSubmissionFormConfig(section._links.config!.href)
                );
                
                const configs = await Promise.all(formConfigPromises);
                setDynamicFormConfigs(configs);
                
                // Set the first section as current
                if (formSections.length > 0) {
                    setCurrentSectionId(formSections[0].id);
                }
                
            } catch (error) {
                console.error("Error initializing form:", error);
                showToast("Failed to load form configuration", "error");
            } finally {
                setIsLoadingForms(false);
            }
        };

        if (!workspaceId) {
            initializeForm();
        }
    }, [collectionId, workspaceId, searchParams, setSearchParams]);

    const handleChange = (fieldName: string, value: any, repeatable: boolean = false) => {
        // For repeatable fields, we store the current input value separately
        // and only add to the array when user clicks "Add"
        setFormData((prevData) => ({
            ...prevData,
            [fieldName]: value,
        }));
    };

    const handleAddRepeatableField = (fieldName: string) => {
        const currentValue = formData[fieldName];
        if (!currentValue || currentValue.trim() === '') return;
        
        setFormData((prevData) => {
            const existingValues = Array.isArray(prevData[`${fieldName}_list`]) 
                ? prevData[`${fieldName}_list`] 
                : [];
            return {
                ...prevData,
                [`${fieldName}_list`]: [...existingValues, currentValue],
                [fieldName]: '', // Clear the input field
            };
        });
    };

    const handleRemoveRepeatableField = (fieldName: string, index: number) => {
        setFormData((prevData) => {
            const existingValues = prevData[`${fieldName}_list`] || [];
            return {
                ...prevData,
                [`${fieldName}_list`]: existingValues.filter((_: any, i: number) => i !== index),
            };
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const filesArray = Array.from(e.target.files);
            setSelectedFiles(prevFiles => [...prevFiles, ...filesArray]);
        }
    };

    const handleRemoveFile = (index: number) => {
        setSelectedFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    };

    const generateThumbnailFromPDF = async (pdfFile: File): Promise<Blob> => {
        const url = URL.createObjectURL(pdfFile);

        const loadingTask = pdfjsLib.getDocument({
            url,
            maxImageSize: 1024 * 1024 * 10,
            disableFontFace: true,
        });

        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);

        const scale = 1.0;
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas context not available.");

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: context, viewport }).promise;
        const thumbCanvas = document.createElement("canvas");
        const thumbContext = thumbCanvas.getContext("2d");
        const thumbWidth = 300;
        const thumbHeight = (thumbWidth / canvas.width) * canvas.height;

        thumbCanvas.width = thumbWidth;
        thumbCanvas.height = thumbHeight;

        if (thumbContext) {
            thumbContext.drawImage(canvas, 0, 0, thumbWidth, thumbHeight);
        }

        URL.revokeObjectURL(url);

        return new Promise((resolve, reject) => {
            thumbCanvas.toBlob(
                (blob) => (blob ? resolve(blob) : reject(new Error("Failed to convert canvas to blob."))),
                "image/jpeg",
                0.9
            );
        });
    };

    // Render field based on input type
    const renderField = (field: DynamicFormField, sectionId: string, rowIndex: number, fieldIndex: number) => {
        const metadata = field.selectableMetadata[0]?.metadata;
        const fieldKey = `${sectionId}_${metadata}_${rowIndex}_${fieldIndex}`;
        
        switch (field.input.type) {
            case 'onebox':
                return (
                    <Box key={fieldKey} mb={2}>
                        <Box display="flex" alignItems="flex-start" gap={1}>
                            <TextField
                                fullWidth
                                label={field.label}
                                name={metadata}
                                value={formData[metadata] || ''}
                                required={field.mandatory && !formData[`${metadata}_list`]?.length}
                                helperText={field.hints}
                                onChange={(e) => handleChange(metadata, e.target.value, field.repeatable)}
                                variant="outlined"
                                className="item_input-field"
                                InputLabelProps={{ className: "custom-label" }}
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter' && field.repeatable) {
                                        e.preventDefault();
                                        handleAddRepeatableField(metadata);
                                    }
                                }}
                            />
                            {field.repeatable && (
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => handleAddRepeatableField(metadata)}
                                    sx={{ mt: 0.5, minWidth: '80px' }}
                                >
                                    Add
                                </Button>
                            )}
                        </Box>
                        {field.repeatable && formData[`${metadata}_list`]?.length > 0 && (
                            <Box mt={1}>
                                {formData[`${metadata}_list`].map((val: string, idx: number) => (
                                    <Box 
                                        key={idx} 
                                        display="flex" 
                                        alignItems="center" 
                                        justifyContent="space-between"
                                        sx={{ 
                                            p: 1, 
                                            mb: 1, 
                                            border: '1px solid #e0e0e0', 
                                            borderRadius: 1,
                                            backgroundColor: '#f5f5f5'
                                        }}
                                    >
                                        <Typography variant="body2">{val}</Typography>
                                        <Button 
                                            size="small" 
                                            color="error"
                                            variant="outlined"
                                            onClick={() => handleRemoveRepeatableField(metadata, idx)}
                                        >
                                            Remove
                                        </Button>
                                    </Box>
                                ))}
                            </Box>
                        )}
                    </Box>
                );
                
            case 'date':
                return (
                    <Box key={fieldKey} mb={2}>
                        <TextField
                            fullWidth
                            type="date"
                            label={field.label}
                            name={metadata}
                            required={field.mandatory}
                            helperText={field.hints}
                            onChange={(e) => handleChange(metadata, e.target.value, field.repeatable)}
                            variant="outlined"
                            className="item_input-field"
                            InputLabelProps={{ 
                                className: "custom-label",
                                shrink: true 
                            }}
                        />
                    </Box>
                );
                
            case 'dropdown':
                const controlledVocab = field.selectableMetadata[0]?.controlledVocabulary;
                return (
                    <Box key={fieldKey} mb={2}>
                        <FormControl fullWidth required={field.mandatory}>
                            <InputLabel>{field.label}</InputLabel>
                            <Select
                                name={metadata}
                                label={field.label}
                                onChange={(e) => handleChange(metadata, e.target.value, field.repeatable)}
                            >
                                {/* Add options based on controlled vocabulary */}
                                <MenuItem value="option1">Option 1</MenuItem>
                                <MenuItem value="option2">Option 2</MenuItem>
                            </Select>
                        </FormControl>
                        {field.hints && (
                            <Typography variant="caption" color="textSecondary">
                                {field.hints}
                            </Typography>
                        )}
                    </Box>
                );
                
            case 'series':
                return (
                    <Box key={fieldKey} mb={2}>
                        <TextField
                            fullWidth
                            label={field.label}
                            name={metadata}
                            required={field.mandatory}
                            helperText={field.hints}
                            onChange={(e) => handleChange(metadata, e.target.value, field.repeatable)}
                            variant="outlined"
                            className="item_input-field"
                            InputLabelProps={{ className: "custom-label" }}
                        />
                    </Box>
                );
                
            case 'textarea':
                return (
                    <Box key={fieldKey} mb={2}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label={field.label}
                            name={metadata}
                            required={field.mandatory}
                            helperText={field.hints}
                            onChange={(e) => handleChange(metadata, e.target.value, field.repeatable)}
                            variant="outlined"
                            className="item_input-field"
                            InputLabelProps={{ className: "custom-label" }}
                        />
                    </Box>
                );
                
            default:
                return (
                    <Box key={fieldKey} mb={2}>
                        <TextField
                            fullWidth
                            label={field.label}
                            name={metadata}
                            required={field.mandatory}
                            helperText={field.hints}
                            onChange={(e) => handleChange(metadata, e.target.value, field.repeatable)}
                            variant="outlined"
                            className="item_input-field"
                            InputLabelProps={{ className: "custom-label" }}
                        />
                    </Box>
                );
        }
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate mandatory fields from all form configs
        const mandatoryFields: string[] = [];
        dynamicFormConfigs.forEach(config => {
            config.rows.forEach(row => {
                row.fields.forEach(field => {
                    if (field.mandatory) {
                        const metadata = field.selectableMetadata[0]?.metadata;
                        if (metadata) {
                            mandatoryFields.push(metadata);
                        }
                    }
                });
            });
        });

        const missingFields = mandatoryFields.filter((field) => {
            // Check if field has a value or a list of values
            const hasValue = formData[field];
            const hasList = formData[`${field}_list`]?.length > 0;
            return !hasValue && !hasList;
        });

        if (missingFields.length > 0) {
            showToast(`Please fill all required fields: ${missingFields.join(', ')}`, "error");
            return;
        }

        try {
            setLoading(true);

            // First, prepare and submit the metadata
            if (!workspaceId) {
                showToast("Workspace ID not available", "error");
                return;
            }
            
            // Prepare form data - merge repeatable field lists into the main data
            const submissionData = { ...formData };
            Object.keys(formData).forEach(key => {
                if (key.endsWith('_list')) {
                    const baseKey = key.replace('_list', '');
                    submissionData[baseKey] = formData[key];
                    delete submissionData[key];
                }
            });
            
            // Use the first form section ID as the primary section
            const primarySectionId = formSections.length > 0 ? formSections[0].id : 'traditionalpageone';
            await createItemDynamic(workspaceId, submissionData, primarySectionId);
            console.log("Metadata saved successfully");

            // Now upload files if any
            if (selectedFiles.length > 0) {
                try {
                    console.log(`Starting upload of ${selectedFiles.length} files:`, selectedFiles.map(f => f.name));
                    
                    // First, upload the first file and thumbnail using InsertImage
                    const firstFile = selectedFiles[0];
                    let uploadedFileUri: string | undefined = undefined;
                    
                    // Generate and upload thumbnail for the first PDF
                    if (firstFile.type === "application/pdf") {
                        console.log("Generating thumbnail for first PDF:", firstFile.name);
                        const thumbnailBlob = await generateThumbnailFromPDF(firstFile);
                        const thumbnailFile = new File([thumbnailBlob], "Thumbnail_TIT_01.jpg", { type: "image/jpeg" });
                        await InsertImage(workspaceId, thumbnailFile);
                        console.log("Thumbnail uploaded successfully");
                    }
                    
                    // Upload the first file
                    console.log("Uploading first file:", firstFile.name);
                    uploadedFileUri = await InsertImage(workspaceId, firstFile);
                    console.log("First file uploaded, URI:", uploadedFileUri);
                    
                    // If there are additional files, upload them to the bundle directly
                    if (selectedFiles.length > 1) {
                        console.log(`Uploading ${selectedFiles.length - 1} additional files`);
                        
                        // Get the bundle ID
                        const bundleId = await getBundleIdFromWorkspace(workspaceId);
                        console.log("Retrieved bundle ID:", bundleId);
                        
                        if (bundleId) {
                            // Upload remaining files directly to bundle
                            const additionalFiles = selectedFiles.slice(1);
                            console.log("Additional files to upload:", additionalFiles.map(f => f.name));
                            
                            // Upload files sequentially to avoid sequenceId conflicts
                            for (const file of additionalFiles) {
                                console.log("Uploading to bundle:", file.name);
                                const result = await uploadFileToBundleDirectly(bundleId, file);
                                console.log(`File ${file.name} uploaded:`, result);
                            }
                            console.log("All additional files uploaded successfully");
                        } else {
                            console.error("Could not get bundle ID for additional files");
                        }
                    }

                    console.log('Files uploaded successfully');
                    
                    // Create workflow item with the first file URI
                    if (uploadedFileUri) {
                        await createWorkflowItem(uploadedFileUri);
                        showToast(`Item and ${selectedFiles.length} file(s) submitted successfully!`, "success");
                        navigate('/adminSearch');
                    } else {
                        showToast("Item metadata saved but no files uploaded", "info");
                        navigate('/adminSearch');
                    }
                } catch (fileError) {
                    console.error("File upload error:", fileError);
                    showToast("Failed to upload files", "error");
                }
            } else if (workspaceId) {
                // No files, just create workflow item with metadata
                const itemUri = `/server/api/submission/workspaceitems/${workspaceId}`;
                await createWorkflowItem(itemUri);
                showToast("Item created successfully!", "success");
                navigate('/adminSearch');
            } else {
                console.error("Workspace ID not available.");
                showToast("Failed to create item", "error");
            }
        } catch (error) {
            console.error("Create item error:", error);
            showToast("Failed to create item. Please try again.", "error");
        } finally {
            setLoading(false);
        }
    };

    if (isLoadingForms) {
        return <Loader />;
    }

    return (
        <Box className="create-item-container">
            <Typography variant="h5" gutterBottom className="create-item-title">
                Create Item
            </Typography>
            {loading && <Loader />}
            
            <form onSubmit={handleSubmit}>
                {/* Render dynamic form sections */}
                {dynamicFormConfigs.map((config, configIndex) => {
                    const sectionHeader = formSections[configIndex]?.header;
                    const shouldShowHeader = sectionHeader && !sectionHeader.startsWith('submit.');
                    
                    return (
                        <Box key={config.id} mb={4}>
                            {shouldShowHeader && (
                                <Typography variant="h6" gutterBottom>
                                    {sectionHeader}
                                </Typography>
                            )}
                            
                            {config.rows.map((row, rowIndex) => (
                                <Box key={`${config.id}_row_${rowIndex}`} mb={2}>
                                    {row.fields.map((field, fieldIndex) => 
                                        renderField(field, config.id, rowIndex, fieldIndex)
                                    )}
                                </Box>
                            ))}
                        </Box>
                    );
                })}

                {/* File Upload Section */}
                <Box className="upload-container" onClick={() => document.getElementById('fileInput')?.click()}>
                    <input 
                        type="file" 
                        id="fileInput" 
                        hidden 
                        multiple 
                        accept="application/pdf,.pdf"
                        onChange={handleFileChange} 
                    />
                    <Typography variant="body2" className="upload-text">
                        <span className="upload-icon">☁️</span> Upload Files (PDF)
                    </Typography>
                    <Typography variant="caption" color="gray">
                        Click or drag and drop multiple PDF files here
                    </Typography>
                </Box>

                {selectedFiles.length > 0 && (
                    <Box sx={{ mt: 2, mb: 2 }}>
                        <Typography variant="body2" fontWeight="bold" gutterBottom>
                            Selected Files ({selectedFiles.length}):
                        </Typography>
                        {selectedFiles.map((file, index) => (
                            <Box 
                                key={index} 
                                display="flex" 
                                alignItems="center" 
                                justifyContent="space-between"
                                sx={{ 
                                    p: 1, 
                                    mb: 1, 
                                    border: '1px solid #e0e0e0', 
                                    borderRadius: 1,
                                    backgroundColor: '#f5f5f5'
                                }}
                            >
                                <Typography variant="body2" sx={{ color: "gray", flex: 1 }}>
                                    📄 {file.name} ({(file.size / 1024).toFixed(2)} KB)
                                </Typography>
                                <Button 
                                    size="small" 
                                    color="error" 
                                    variant="outlined"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveFile(index);
                                    }}
                                >
                                    Remove
                                </Button>
                            </Box>
                        ))}
                    </Box>
                )}

                <Box className="item-submit_main">
                    <Button type="submit" variant="contained" color="primary" className="create-item-submit">
                        Submit
                    </Button>
                </Box>
            </form>
        </Box>
    );
};

export default CreateItem;