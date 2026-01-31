export interface FormField {
    id: number;
    name: string;
    label: string;
    type: string;
    required: boolean;
}

export const formFields: FormField[] = [
    { id: 1, name: "dc.patientname", label: "Patient Name", type: "text", required: false },
    { id: 2, name: "dc.uhidno", label: "UHID Name", type: "text", required: false },
    { id: 3, name: "dc.mrdno", label: "MRD No", type: "text", required: false },
    { id: 4, name: "dc.mlc", label: "MLC", type: "text", required: false },
    { id: 5, name: "dc.encounterid", label: "Encounter Id", type: "text", required: false },
    { id: 6, name: "dc.filetype", label: "File Type", type: "text", required: false },
    { id: 7, name: "dc.doctorname", label: "Doctor Name", type: "text", required: false },
    { id: 8, name: "dc.diagnosis", label: "Diagnosis", type: "text", required: false },
    { id: 9, name: "dc.title", label: "Title", type: "text", required: true },
    { id: 10, name: "dc.title.alternative", label: "Other Titles", type: "text", required: false },
    { id: 11, name: "dc.date.created", label: "Date Of Admission", type: "date", required: true },
    { id: 12, name: "dc.dod", label: "Discharge Date(eg:dd-mm-yyyy)", type: "text", required: true }

     
    
];



export interface PatchOperation {
    op: 'add' | 'remove' | 'replace';
    path: string;
    value?: any;
}

export interface ItemInfo {
    id: string;
    uuid: string;
    name: string;
    metadata: {
        [key: string]: { value: string }[];
    };
}

export interface CreateItemProps {
    collectionId: string;
}

export interface workspaceitemresponse {
    id: string;
    _links: {
        self: {
            href: string;
        };
    };
}

export interface Workspaceresponse {
    id: string;
}

// Dynamic Form Types
export interface SelectableMetadata {
    metadata: string;
    label: string | null;
    closed: boolean;
    controlledVocabulary?: string;
}

export interface FieldInput {
    type: string;
}

export interface DynamicFormField {
    input: FieldInput;
    label: string;
    mandatory: boolean;
    repeatable: boolean;
    hints?: string;
    mandatoryMessage?: string;
    style?: string;
    selectableMetadata: SelectableMetadata[];
    languageCodes: any[];
    typeBind: any[];
}

export interface FormRow {
    fields: DynamicFormField[];
}

export interface SubmissionFormConfig {
    id: string;
    name: string;
    rows: FormRow[];
    type: string;
    _links: {
        self: {
            href: string;
        };
    };
}

export interface SubmissionSection {
    id: string;
    header?: string;
    mandatory: boolean;
    sectionType: string;
    type: string;
    scope?: string;
    visibility?: {
        main: string | null;
        other: string;
    };
    _links: {
        self: {
            href: string;
        };
        config?: {
            href: string;
        };
    };
}

export interface SubmissionDefinition {
    id: string;
    name: string;
    type: string;
    isDefault: boolean;
    _links: {
        collections: {
            href: string;
        };
        sections: {
            href: string;
        };
        self: {
            href: string;
        };
    };
    _embedded: {
        sections: {
            _embedded: {
                sections: SubmissionSection[];
            };
            _links: {
                self: {
                    href: string;
                };
            };
            page: {
                number: number;
                size: number;
                totalPages: number;
                totalElements: number;
            };
        };
    };
}

export interface WorkspaceItemWithDefinition {
    id: number;
    errors: Array<{
        message: string;
        paths: string[];
    }>;
    lastModified: string;
    sections: {
        [key: string]: any;
    };
    type: string;
    _links: {
        [key: string]: any;
    };
    _embedded: {
        item: any;
        submissionDefinition: SubmissionDefinition;
        collection: any;
    };
}