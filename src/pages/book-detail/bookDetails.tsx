import React, { useEffect, useState } from 'react';
import { fetchItemDetails } from '../../api/item';
import { fetchBitstreams, fetchItemBundles } from '../../api/bitstream';
import { useNavigate, useParams } from 'react-router-dom';
import './bookDetail.css';
import { Bitstream, BookDetailsData } from '../../data/bookDetail';
import { siteConfig } from '../../data/data';
import { downloadPDF } from '../../api/bitstream';
import { useAuth } from '../../contexts/AuthContext';
import { iconsImgs } from '../../utils/images';
import { IconButton } from '@mui/material';
import Loader from '../loader/loader';
import SecureImage from '../Search/SecureImage';
import { useUserGroups } from '../../contexts/groupTypeContext';
import { getowningCollection } from '../../api/item';




const BookDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [item, setItem] = useState<BookDetailsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [originalBitstreams, setOriginalBitstreams] = useState<Bitstream[]>([]);
    const [thumbnailBitstreams, setThumbnailBitstreams] = useState<Bitstream[]>([]);
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { isAdministrator, groupCategories } = useUserGroups();
    const [collection, setCollection] = useState<any>(null);
    const fetchOwningCollection = async (itemId: string) => {
        try {
            const collection = await getowningCollection(itemId);
            setCollection(collection);
        } catch (error) {
            console.error("Error fetching owning collection:", error);
        }
    }
    useEffect(() => {
        fetchOwningCollection(id || '');
    }, [])


    const displayEditButton = () => {
        const uploadGroups = groupCategories.upload.map(group =>
            group.name.replace('_Upload', '')
        );

        const adminGroups = groupCategories.admin.map(group =>
            group.name.replace('_Admin', '')
        );

        const allAccessGroups = Array.from(new Set([...uploadGroups, ...adminGroups]));
        return allAccessGroups.includes(collection)
    };

    const isAccess = displayEditButton();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                if (id) {
                    const itemDetails = await fetchItemDetails(id);
                    setItem(itemDetails);
                    const bundles = await fetchItemBundles(id);
                    if (bundles.length > 0) {
                        const originalBundle = bundles.find(b => b.name === 'ORIGINAL') || bundles[0];
                        const thumbnailBundle = bundles.find(b => b.name === 'THUMBNAIL') || bundles[0];
                        const originalbitstreamsData = await fetchBitstreams(originalBundle.uuid);
                        const thumbnailbitstreamsData = await fetchBitstreams(thumbnailBundle.uuid);
                        setOriginalBitstreams(originalbitstreamsData);
                        setThumbnailBitstreams(thumbnailbitstreamsData);
                    }
                }
            } catch (error) {
                setError("Data not found");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const getMetadataValue = (field: string): string | null => {
        if (!item || !item.metadata) return null;
        const metadataField = item.metadata[field as keyof typeof item.metadata];
        return metadataField && metadataField.length > 0 ? metadataField[0].value : null;
    };

    const title = getMetadataValue('dc.title') || getMetadataValue('dc.uhidno');
    const PatientName = getMetadataValue('dc.patientname');
    const EncounterId = getMetadataValue('dc.encounterid');
    const DOA = getMetadataValue('dc.date.created');
    const Year = getMetadataValue('dc.dod');
    const doctor = getMetadataValue('dc.doctorname');
    const diagnosis = getMetadataValue('dc.diagnosis');
    const filetype = getMetadataValue('dc.filetype');
    const Studentname = getMetadataValue('dc.studentname');
    const mlc = getMetadataValue('dc.mlc');
    const mrd = getMetadataValue('dc.mrdno');
    const uhid = getMetadataValue('dc.uhidno');
    const speciality = getMetadataValue('dc.speciality');
    const employeeName = getMetadataValue('dc.employeename');
    const employeeCode = getMetadataValue('dc.employeecode');
    const joiningYear = getMetadataValue('dc.joiningyear');
    const employeeType = getMetadataValue('dc.employeetype');
    const joiningDate = getMetadataValue('dc.joiningdate');
    const post = getMetadataValue('dc.post');
    const companyCode = getMetadataValue('dc.companycode');
    const unitCode = getMetadataValue('dc.unitcode');
    const department = getMetadataValue('dc.departmentname');
    const employeeCat = getMetadataValue('dc.employeecategory');

    if (isLoading) return <Loader />;
    if (error) return <h3>{error}</h3>;
    if (!item) return <div>Item not found</div>;

    return (
        <>

            <div className='container main_bdtl_div'>
                <div className='d-flex align-items-center mb-3'>
                    <IconButton color="primary" className="back_btn" onClick={() => navigate(-1)} title="back_btn">
                        <img className="back_icon" src={iconsImgs.back_btn} alt="Back" />
                    </IconButton>
                    <h1 className='bdtl_title ms-2'>{title}</h1>
                </div>
                <div className='row'>
                    <div className='col-lg-4 col-md-12 col-12 text-center mb-3'>
                        {(() => {
                            // First, try to get thumbnail from thumbnailBitstreams
                            const validThumbnails = thumbnailBitstreams.filter(bitstream => 
                                /\.(jpg|jpeg|png|gif|webp|pdf)$/i.test(bitstream.name)
                            );
                            
                            if (validThumbnails.length > 0) {
                                // Show the first thumbnail if available
                                return (
                                    <SecureImage
                                        key={validThumbnails[0].uuid}
                                        uuid={validThumbnails[0].uuid}
                                        className="thumbnail-img img-fluid"
                                        alt="Thumbnail"
                                    />
                                );
                            } else {
                                // Fallback: Show first page of first PDF from originalBitstreams
                                const firstPdf = originalBitstreams.find(bitstream => 
                                    /\.pdf$/i.test(bitstream.name)
                                );
                                
                                if (firstPdf) {
                                    return (
                                        <SecureImage
                                            key={firstPdf.uuid}
                                            uuid={firstPdf.uuid}
                                            className="thumbnail-img img-fluid"
                                            alt="PDF First Page"
                                        />
                                    );
                                }
                            }
                            
                            return null;
                        })()}
                    </div>

                    <div className='col-lg-8 col-md-12 col-12'>
                        <table className='modern-table w-100'>
                            <tbody>
                                {uhid && (
                                    <tr>
                                        <th>UHID Number</th>
                                        <td>{uhid}</td>
                                    </tr>
                                )}

                                {EncounterId && (
                                    <tr>
                                        <th>Encounter Id</th>
                                        <td>{EncounterId}</td>
                                    </tr>
                                )}

                                {PatientName && (
                                    <tr>
                                        <th>Patient Name</th>
                                        <td>{PatientName}</td>
                                    </tr>
                                )}

                                {DOA && (
                                    <tr>
                                        <th>Date Of Admission</th>
                                        <td>{DOA}</td>
                                    </tr>
                                )}

                                {Year && (
                                    <tr>
                                        <th>Date Of Discharge</th>
                                        <td>{Year}</td>
                                    </tr>
                                )}

                                {doctor && (
                                    <tr>
                                        <th>Doctor Name</th>
                                        <td>{doctor}</td>
                                    </tr>
                                )}

                                {mrd && (
                                    <tr>
                                        <th>MRD NUMBER</th>
                                        <td>{mrd}</td>
                                    </tr>
                                )}

                                {diagnosis && (
                                    <tr>
                                        <th>Diagnosis</th>
                                        <td>{diagnosis}</td>
                                    </tr>
                                )}

                                {mlc && (
                                    <tr>
                                        <th>MLC</th>
                                        <td>{mlc}</td>
                                    </tr>
                                )}

                                {filetype && (
                                    <tr>
                                        <th>File Type</th>
                                        <td>{filetype}</td>
                                    </tr>
                                )}
                                {speciality && (
                                    <tr>
                                        <th>Speciality</th>
                                        <td>{speciality}</td>
                                    </tr>
                                )}
                                {employeeName && (
                                    <tr>
                                        <th>Employee Name</th>
                                        <td>{employeeName}</td>
                                    </tr>
                                )}

                                {employeeCode && (
                                    <tr>
                                        <th>Employee Code</th>
                                        <td>{employeeCode}</td>
                                    </tr>
                                )}

                                {joiningYear && (
                                    <tr>
                                        <th>Joining Year</th>
                                        <td>{joiningYear}</td>
                                    </tr>
                                )}

                                {employeeType && (
                                    <tr>
                                        <th>Employee Type</th>
                                        <td>{employeeType}</td>
                                    </tr>
                                )}

                                {joiningDate && (
                                    <tr>
                                        <th>Joining Date</th>
                                        <td>{joiningDate}</td>
                                    </tr>
                                )}

                                {post && (
                                    <tr>
                                        <th>Post</th>
                                        <td>{post}</td>
                                    </tr>
                                )}

                                {companyCode && (
                                    <tr>
                                        <th>Company Code</th>
                                        <td>{companyCode}</td>
                                    </tr>
                                )}

                                {unitCode && (
                                    <tr>
                                        <th>Unit Code</th>
                                        <td>{unitCode}</td>
                                    </tr>
                                )}

                                {department && (
                                    <tr>
                                        <th>Department</th>
                                        <td>{department}</td>
                                    </tr>
                                )}

                                {employeeCat && (
                                    <tr>
                                        <th>Employee Category</th>
                                        <td>{employeeCat}</td>
                                    </tr>
                                )}

                                {originalBitstreams.length > 0 && (() => {
                    
                                    const pdfBitstreams = originalBitstreams.filter(bitstream => 
                                        /\.pdf$/i.test(bitstream.name)
                                    );

                                    if (pdfBitstreams.length === 0) {
                                        return null;
                                    }
                                    if (pdfBitstreams.length === 1) {
                                        return (
                                            <>
                                                <tr>
                                                    <th>Action</th>
                                                    <td>
                                                        <div className='d-flex flex-wrap gap-2'>
                                                            {pdfBitstreams.map(bitstream => (
                                                                <React.Fragment key={bitstream.uuid}>
                                                                    <button
                                                                        className="custom-btn"
                                                                        onClick={() =>
                                                                            window.open(
                                                                                `/pdf-viewer?uuid=${encodeURIComponent(bitstream.uuid)}&itemId=${encodeURIComponent(id ?? '')}`,
                                                                                '_blank'
                                                                            )
                                                                        }
                                                                    >
                                                                        View PDF
                                                                    </button>

                                                                    <button className='custom-btn' onClick={() => window.open(`/flip-book-viewer?uuid=${bitstream.uuid}`, '_blank')}>
                                                                        View In Flip PDF
                                                                    </button>
                                                                    {isAuthenticated && (
                                                                        <button className='custom-btn' onClick={() => downloadPDF(bitstream.uuid, bitstream.name, id || '')}>
                                                                            Download PDF
                                                                        </button>
                                                                    )}
                                                                </React.Fragment>
                                                            ))}
                                                        </div>
                                                    </td>
                                                </tr>
                                                {isAuthenticated && (isAdministrator || isAccess) && (
                                                    <tr>
                                                        <td colSpan={2} className="text-end">
                                                            <button className='custom-btn' style={{ width: '100%' }} onClick={() => navigate(`/edit-item/${id}`)}>
                                                                Edit Item
                                                            </button>
                                                        </td>
                                                    </tr>
                                                )}
                                            </>
                                        );
                                    }
                                    
                                    if (pdfBitstreams.length > 1) {
                                        return (
                                            <>
                                                <tr>
                                                    <th colSpan={2} style={{ fontSize: '1.1rem', paddingTop: '1rem' }}>
                                                        PDF Files ({pdfBitstreams.length})
                                                    </th>
                                                </tr>
                                                {pdfBitstreams.map((bitstream, index) => (
                                                    <tr key={bitstream.uuid} style={{ borderBottom: '1px solid #e0e0e0' }}>
                                                        <td style={{ paddingTop: '1rem', paddingBottom: '1rem' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                                <span style={{ 
                                                                    backgroundColor: '#e3f2fd', 
                                                                    padding: '0.25rem 0.5rem', 
                                                                    borderRadius: '4px',
                                                                    fontSize: '0.875rem',
                                                                    fontWeight: 'bold'
                                                                }}>
                                                                    {index + 1}
                                                                </span>
                                                                <span style={{ fontWeight: '500' }}>{bitstream.name}</span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex flex-wrap gap-2">
                                                                <button 
                                                                    className='custom-btn' 
                                                                    onClick={() => 
                                                                        window.open(
                                                                            `/pdf-viewer?uuid=${encodeURIComponent(bitstream.uuid)}&itemId=${encodeURIComponent(id ?? '')}`, 
                                                                            '_blank'
                                                                        )
                                                                    }
                                                                >
                                                                    View PDF
                                                                </button>
                                                                <button 
                                                                    className='custom-btn' 
                                                                    onClick={() => window.open(`/flip-book-viewer?uuid=${bitstream.uuid}`, '_blank')}
                                                                >
                                                                    View In Flip PDF
                                                                </button>
                                                                {isAuthenticated && (
                                                                    <button 
                                                                        className='custom-btn' 
                                                                        onClick={() => downloadPDF(bitstream.uuid, bitstream.name, id || '')}
                                                                    >
                                                                        Download PDF
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {isAuthenticated && (isAdministrator || isAccess) && (
                                                    <tr>
                                                        <td colSpan={2} className="text-end" style={{ paddingTop: '1rem' }}>
                                                            <button className='custom-btn' style={{ width: '100%' }} onClick={() => navigate(`/edit-item/${id}`)}>
                                                                Edit Item
                                                            </button>
                                                        </td>
                                                    </tr>
                                                )}
                                            </>
                                        );
                                    }
                                    return null;
                                })()}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </>
    );
};

export default BookDetails;
