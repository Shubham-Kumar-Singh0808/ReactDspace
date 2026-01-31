import { Bitstream } from "./bookDetail";
export interface AdvancedFilter {
  field: string;
  operator: string;
  value: string;
}
export interface SearchParams {
  query?: string;
  page?: number;
  size?: number;
  sort?: string;
  scope?: string;
  filters?: SearchFilters;
  advancedFilters?: AdvancedFilter[];
}

export interface FilterOption {
  id: string;
  label: string;
  count: number;
}
export const formatSubjects = (subjects?: string[]): string[] => {
  if (!subjects) return [];

  return subjects.map((subject) => {
    const firstPart = subject.split(/[&,_]/)[0].trim();
    return firstPart.length > 25 ? firstPart.slice(0, 25) + '...' : firstPart;
  });
};

export interface SearchFilters {
  [key: string]: string[] | boolean | null | undefined;
  employeecode?: string[];
  employeename?:string[];
  employeetype?:string[];
  date?:string[];
  post?: string[];
  companycode?: string[];
  departmentname?: string[];
  unitcode?: string[];
  employeecategory?: string[];
}

export interface SortOption {
  value: string;
  label: string;
  apiValue: string;
}

export interface ResultsPerPageOption {
  value: number;
  label: string;
}

export interface FilterSection {
  id: string;
  label: string;
  defaultExpanded: boolean;
  fieldName: string;
  filterType: 'checkbox' | 'range' | 'boolean';
}

export const metadataFields = {
  title: 'dc.filenumber',
  abstract: 'dc.title',
  date: 'dc.date.created',
  author: 'dc.contributor.author',
  entityType: 'dspace.entity.type',
  publisher: 'dc.publisher',
  encounter: 'dc.encounterid',
  patientName: 'dc.patientname',
  dateofAdmission: 'dc.dod',
  DoctorName: 'dc.doctorname',
  MrdNo: 'dc.mrdno',
  uhid: 'dc.uhidno',
  dod: 'dc.dod',
  speciality: 'dc.speciality',
  employeeId:'dc.employeecode',
  employeename:'dc.employeename',
  employeetype	:'dc.employeetype',
  joiningyear: 'dc.joiningyear',
  post: 'dc.post',
  dateofjoining: 'dc.joiningdate',
  companycode: 'dc.companycode',
  unitcode: 'dc.unitcode',
  department: 'dc.departmentname',
  employeeCat: 'dc.employeecategory'

  
} as const;

export const sortOptions: SortOption[] = [
  { value: 'relevant', label: 'Most Relevant', apiValue: 'score,DESC' },
  { value: 'title-asc', label: 'Title Ascending', apiValue: 'dc.title,ASC' },
  { value: 'title-desc', label: 'Title Descending', apiValue: 'dc.title,DESC' },
  { value: 'accessioned-asc', label: 'Accessioned Date Ascending', apiValue: 'dc.date.accessioned,ASC' },
  { value: 'accessioned-desc', label: 'Accessioned Date Descending', apiValue: 'dc.date.accessioned,DESC' }
];

export const resultsPerPageOptions: ResultsPerPageOption[] = [
  { value: 1, label: '1' },
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 100, label: '100' }
];

export const filterSections: FilterSection[] = [
 
{
  id: 'companycode',
  label: 'Company Code',
  defaultExpanded: false,
  fieldName: 'companycode',
  filterType: 'checkbox'
},
{
  id: 'unitcode',
  label: 'Unit Code',
  defaultExpanded: false,
  fieldName: 'unitcode',
  filterType: 'checkbox'
},
{
  id: 'employeecategory',
  label: 'Category',
  defaultExpanded: false,
  fieldName: 'employeecategory',
  filterType: 'checkbox'
},
{
  id: 'employeecode',
  label: 'Employee Code',
  defaultExpanded: false,
  fieldName: 'employeecode',
  filterType: 'checkbox'
},
{
  id: 'employeename',
  label: 'Employe Name',
  defaultExpanded: false,
  fieldName: 'employeename',
  filterType: 'checkbox'
},
{
  id: 'employeetype',
  label: 'Employe Type',
  defaultExpanded: false,
  fieldName: 'employeetype',
  filterType: 'checkbox'
},
{
  id: 'post',
  label: 'Post',
  defaultExpanded: false,
  fieldName: 'post',
  filterType: 'checkbox'
},
{
  id: 'joiningdate',
  label: 'Joining Date',
  defaultExpanded: false,
  fieldName: 'joiningdate',
  filterType: 'range'
},
{
  id: 'departmentname',
  label: 'Department',
  defaultExpanded: false,
  fieldName: 'departmentname',
  filterType: 'checkbox'
},
];

export interface ObjectSearchResult {
  _embedded: {
    searchResult: {
      _embedded: {
        objects: any[];
      };
      page?: {
        size: number;
        totalElements: number;
        totalPages: number;
        number: number;
      };
    };
  };
}

export interface FacetResult {
  _embedded: {
    values: Array<{ label: string; count: number }>;
  };
  page?: {
    totalElements: number;
  };
}

export interface Bundle {
  name: string;
  _embedded?: {
    bitstreams?: Bitstream[];
  };
}

export interface AdvancedSearchField {
  id: string;
  label: string;
  fieldName: string;
  operators: SearchOperator[];
}

export interface SearchOperator {
  id: string;
  label: string;
  apiValue: string;
}

const commonOperators: SearchOperator[] = [
  { id: 'equals', label: 'Equals', apiValue: 'equals' },
  { id: 'notEquals', label: 'Not Equals', apiValue: 'notequals' },
  { id: 'contains', label: 'Contains', apiValue: 'contains' },
  { id: 'notContains', label: 'Not Contains', apiValue: 'notcontains' },
  {id: 'authority', label: 'Authority', apiValue: 'authority'},
  {id: 'notauthority', label: 'Not Authority', apiValue: 'notauthority'},
  {id: 'query', label: 'Query', apiValue: 'query'}
]

export const advancedSearchFields: AdvancedSearchField[] = [
  {
    id: 'title',
    label: 'Title',
    fieldName: 'title',
    operators: commonOperators
  },
  {
    id: 'author',
    label: 'Author',
    fieldName: 'author',
    operators: commonOperators
  },
  {
    id: 'subject',
    label: 'Subject',
    fieldName: 'subject',
    operators: commonOperators
  },
  {
    id: 'fileType',
    label: 'File Type',
    fieldName: 'filetype',
    operators: commonOperators
  },
];

export interface AdvancedFilter {
  id?: string;
  field: string;
  operator: string;
  value: string;
}