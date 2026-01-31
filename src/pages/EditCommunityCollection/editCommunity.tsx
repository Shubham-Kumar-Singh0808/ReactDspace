import React, { useEffect, useState } from 'react'
import { fetchCommunities, fetchCollectionsItem, deleteCommunity, editCommunity, fetchSubCommunities } from '../../api/communities';
import { Box, Container, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, TextField, Collapse, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';
import { iconsImgs } from '../../utils/images';
import { deleteCollection, editCollection } from '../../api/collection';
import { Collection, Community, CommunityResponse, EmbeddedCollections } from '../../data/communityData';
import Loader from '../loader/loader';
import { useNavigate, Navigate } from 'react-router-dom';
import TopCommunity from "../community/topCommunity";
import SubCommunity from '../community/SubCommunity';
import SelectCommunityModal from '../collection/selectCommunity';
import { useAuth } from '../../contexts/AuthContext';


const EditCommunity = () => {
    const { isAuthenticated, loading } = useAuth();
    const [communities, setCommunities] = useState<Community[]>([]);
    const [expandedCommunity, setExpandedCommunity] = useState<string | null>(null);
    const [expandedSubCommunity, setExpandedSubCommunity] = useState<string | null>(null);
    const [collections, setCollections] = useState<Record<string, Collection[]>>({});
    const [subCommunities, setSubCommunities] = useState<Record<string, Community[]>>({});
    const [subCommunityCollections, setSubCommunityCollections] = useState<Record<string, Collection[]>>({});
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{
        type: 'community' | 'collection' | 'subcommunity';
        uuid: string;
        communityUuid?: string;
        name: string;
    } | null>(null);

    const navigate = useNavigate();

    const [modalOpen, setModalOpen] = useState(false);
    const [openCommunityModal, setOpenCommunityModal] = useState(false);
    const [openSubCommunityModal, setOpenSubCommunityModal] = useState(false);

    const handleButtonClick = () => {
        setModalOpen(true);
    };


    const handleButtonCommunity = () => {
        setOpenCommunityModal(true);
    };


    const fetchCommunityData = async () => {
        try {
            const response = await fetchCommunities();
            const communityData = response as CommunityResponse;
            const allCommunities = communityData._embedded.communities;
            
            // Fetch sub-communities for all communities to identify which are sub-communities
            const subCommunityUuids = new Set<string>();
            
            await Promise.all(allCommunities.map(async (community) => {
                try {
                    const subCommResponse: any = await fetchSubCommunities(community.uuid);
                    const subComms = subCommResponse?._embedded?.subcommunities || [];
                    subComms.forEach((subComm: any) => {
                        subCommunityUuids.add(subComm.uuid);
                    });
                } catch (e) {
                    // Ignore errors for individual sub-community fetches
                }
            }));
            
            // Filter out communities that are sub-communities of other communities
            const topLevelCommunities = allCommunities.filter(
                (community) => !subCommunityUuids.has(community.uuid)
            );
            
            setCommunitiesWithEditingState(topLevelCommunities);
            setIsLoading(false);
        } catch (err) {
            setError('Failed to fetch communities');
            setIsLoading(false);
        }
    };
    useEffect(() => {
        fetchCommunityData();
    }, []);

    const setCommunitiesWithEditingState = (communities: Community[]) => {
        setCommunities(communities.map(community => ({
            ...community,
            isEditing: false,
            editedTitle: community.metadata["dc.title"]?.[0]?.value || ''
        })));
    };

    const handleEditClick = (uuid: string) => {
        setCommunities(communities.map(community => {
            if (community.uuid === uuid) {
                return {
                    ...community,
                    isEditing: true,
                    editedTitle: community.metadata["dc.title"]?.[0]?.value || ''
                };
            }
            return community;
        }));
    };

    const handleSaveClick = async (uuid: string) => {
        try {
            const community = communities.find(c => c.uuid === uuid);
            if (!community) return;

            const originalTitle = community.metadata["dc.title"]?.[0]?.value || '';

            if (community.editedTitle === originalTitle) {
                setCommunities(communities.map(value => {
                    if (value.uuid === uuid) {
                        return {
                            ...value,
                            isEditing: false
                        };
                    }
                    return value;
                }));
                return;
            }

            await editCommunity(uuid, community.editedTitle || '');
            setCommunities(communities.map(value => {
                if (value.uuid === uuid) {
                    return {
                        ...value,
                        isEditing: false,
                        metadata: {
                            ...value.metadata,
                            "dc.title": [{ ...value.metadata["dc.title"][0], value: value.editedTitle || '' }]
                        }
                    };
                }
                return value;
            }));

        } catch (err) {
            console.error('Failed to update community', err);
        }
    };

    const handleCancelClick = (uuid: string) => {
        setCommunities(communities.map(community => {
            if (community.uuid === uuid) {
                return {
                    ...community,
                    isEditing: false,
                    editedTitle: community.metadata["dc.title"]?.[0]?.value || ''
                };
            }
            return community;
        }));
    };

    const handleTitleChange = (uuid: string, value: string) => {
        setCommunities(communities.map(community => {
            if (community.uuid === uuid) {
                return {
                    ...community,
                    editedTitle: value
                };
            }
            return community;
        }));
    };

    const handleDeleteClick = (uuid: string) => {
        const community = communities.find(c => c.uuid === uuid);
        if (!community) return;

        setItemToDelete({
            type: 'community',
            uuid,
            name: community.metadata["dc.title"]?.[0]?.value || 'this community'
        });
        setDeleteModalOpen(true);
    };

    const handleShowCollection = async (uuid: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        try {
            // Fetch collections
            const response = await fetchCollectionsItem(uuid);
            const collectionData = response as EmbeddedCollections;
            const collectionsWithEditingState = collectionData._embedded.collections.map(collection => ({
                ...collection,
                isEditing: false,
                editedTitle: collection.metadata["dc.title"]?.[0]?.value || ''
            }));

            setCollections(prev => ({
                ...prev,
                [uuid]: collectionsWithEditingState
            }));

            // Fetch sub-communities
            const subCommResponse: any = await fetchSubCommunities(uuid);
            const subCommList = subCommResponse._embedded?.subcommunities || [];
            const subCommWithEditingState = subCommList.map((subComm: any) => ({
                ...subComm,
                uuid: subComm.uuid,
                metadata: subComm.metadata || { "dc.title": [{ value: subComm.name, language: null, authority: null, confidence: -1, place: 0 }] },
                isEditing: false,
                editedTitle: subComm.metadata?.["dc.title"]?.[0]?.value || subComm.name || ''
            }));

            setSubCommunities(prev => ({
                ...prev,
                [uuid]: subCommWithEditingState
            }));

            setExpandedCommunity(expandedCommunity === uuid ? null : uuid);
        } catch (err) {
            setError('Failed to fetch data');
        }
    };

    const handleCollectionEditClick = (communityUuid: string, collectionUuid: string) => {
        setCollections(prev => {
            const updatedCollections = { ...prev };
            updatedCollections[communityUuid] = updatedCollections[communityUuid].map(collection => {
                if (collection.uuid === collectionUuid) {
                    return {
                        ...collection,
                        isEditing: true,
                        editedTitle: collection.metadata["dc.title"]?.[0]?.value || ''
                    };
                }
                return collection;
            });
            return updatedCollections;
        });
    };

    const handleCollectionSaveClick = async (communityUuid: string, collectionUuid: string) => {
        try {
            const collection = collections[communityUuid]?.find(value => value.uuid === collectionUuid);
            if (!collection) return;

            const originalTitle = collection.metadata["dc.title"]?.[0]?.value || '';

            if (collection.editedTitle === originalTitle) {
                setCollections(prev => {
                    const updatedCollections = { ...prev };
                    updatedCollections[communityUuid] = updatedCollections[communityUuid].map(community => {
                        if (community.uuid === collectionUuid) {
                            return {
                                ...community,
                                isEditing: false
                            };
                        }
                        return community;
                    });
                    return updatedCollections;
                });
                return;
            }

            await editCollection(collectionUuid, collection.editedTitle || '');

            setCollections(prev => {
                const updatedCollections = { ...prev };
                updatedCollections[communityUuid] = updatedCollections[communityUuid].map(community => {
                    if (community.uuid === collectionUuid) {
                        return {
                            ...community,
                            isEditing: false,
                            metadata: {
                                ...community.metadata,
                                "dc.title": [{ ...community.metadata["dc.title"][0], value: community.editedTitle || '' }]
                            }
                        };
                    }
                    return community;
                });
                return updatedCollections;
            });
        } catch (err) {
            console.error('Failed to update collection', err);
        }
    };

    const handleCollectionCancelClick = (communityUuid: string, collectionUuid: string) => {
        setCollections(prev => {
            const updatedCollections = { ...prev };
            updatedCollections[communityUuid] = updatedCollections[communityUuid].map(collection => {
                if (collection.uuid === collectionUuid) {
                    return {
                        ...collection,
                        isEditing: false,
                        editedTitle: collection.metadata["dc.title"]?.[0]?.value || ''
                    };
                }
                return collection;
            });
            return updatedCollections;
        });
    };

    const handleCollectionTitleChange = (communityUuid: string, collectionUuid: string, value: string) => {
        setCollections(prev => {
            const updatedCollections = { ...prev };
            updatedCollections[communityUuid] = updatedCollections[communityUuid].map(collection => {
                if (collection.uuid === collectionUuid) {
                    return {
                        ...collection,
                        editedTitle: value
                    };
                }
                return collection;
            });
            return updatedCollections;
        });
    };

    const handleCollectionDeleteClick = (communityUuid: string, collectionUuid: string) => {
        const collection = collections[communityUuid]?.find(c => c.uuid === collectionUuid);
        if (!collection) return;

        setItemToDelete({
            type: 'collection',
            uuid: collectionUuid,
            communityUuid,
            name: collection.metadata["dc.title"]?.[0]?.value || 'this collection'
        });
        setDeleteModalOpen(true);
    };

    // Sub-community handlers
    const handleSubCommunityEditClick = (parentUuid: string, subCommUuid: string) => {
        setSubCommunities(prev => {
            const updated = { ...prev };
            updated[parentUuid] = updated[parentUuid].map(subComm => {
                if (subComm.uuid === subCommUuid) {
                    return { ...subComm, isEditing: true, editedTitle: subComm.metadata?.["dc.title"]?.[0]?.value || '' };
                }
                return subComm;
            });
            return updated;
        });
    };

    const handleSubCommunitySaveClick = async (parentUuid: string, subCommUuid: string) => {
        try {
            const subComm = subCommunities[parentUuid]?.find(s => s.uuid === subCommUuid);
            if (!subComm) return;
            const originalTitle = subComm.metadata?.["dc.title"]?.[0]?.value || '';
            if (subComm.editedTitle === originalTitle) {
                setSubCommunities(prev => {
                    const updated = { ...prev };
                    updated[parentUuid] = updated[parentUuid].map(s => s.uuid === subCommUuid ? { ...s, isEditing: false } : s);
                    return updated;
                });
                return;
            }
            await editCommunity(subCommUuid, subComm.editedTitle || '');
            setSubCommunities(prev => {
                const updated = { ...prev };
                updated[parentUuid] = updated[parentUuid].map(s => {
                    if (s.uuid === subCommUuid) {
                        return { ...s, isEditing: false, metadata: { ...s.metadata, "dc.title": [{ ...s.metadata["dc.title"][0], value: s.editedTitle || '' }] } };
                    }
                    return s;
                });
                return updated;
            });
        } catch (err) {
            console.error('Failed to update sub-community', err);
        }
    };

    const handleSubCommunityCancelClick = (parentUuid: string, subCommUuid: string) => {
        setSubCommunities(prev => {
            const updated = { ...prev };
            updated[parentUuid] = updated[parentUuid].map(subComm => {
                if (subComm.uuid === subCommUuid) {
                    return { ...subComm, isEditing: false, editedTitle: subComm.metadata?.["dc.title"]?.[0]?.value || '' };
                }
                return subComm;
            });
            return updated;
        });
    };

    const handleSubCommunityTitleChange = (parentUuid: string, subCommUuid: string, value: string) => {
        setSubCommunities(prev => {
            const updated = { ...prev };
            updated[parentUuid] = updated[parentUuid].map(subComm => {
                if (subComm.uuid === subCommUuid) {
                    return { ...subComm, editedTitle: value };
                }
                return subComm;
            });
            return updated;
        });
    };

    const handleSubCommunityDeleteClick = (parentUuid: string, subCommUuid: string) => {
        const subComm = subCommunities[parentUuid]?.find(s => s.uuid === subCommUuid);
        if (!subComm) return;
        setItemToDelete({
            type: 'subcommunity',
            uuid: subCommUuid,
            communityUuid: parentUuid,
            name: subComm.metadata?.["dc.title"]?.[0]?.value || 'this sub-community'
        });
        setDeleteModalOpen(true);
    };

    // Handler to expand sub-community and fetch its collections
    const handleExpandSubCommunity = async (subCommUuid: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        try {
            const response = await fetchCollectionsItem(subCommUuid);
            const collectionData = response as EmbeddedCollections;
            const collectionsWithEditingState = collectionData._embedded.collections.map(collection => ({
                ...collection,
                isEditing: false,
                editedTitle: collection.metadata["dc.title"]?.[0]?.value || ''
            }));

            setSubCommunityCollections(prev => ({
                ...prev,
                [subCommUuid]: collectionsWithEditingState
            }));

            setExpandedSubCommunity(expandedSubCommunity === subCommUuid ? null : subCommUuid);
        } catch (err) {
            console.error('Failed to fetch sub-community collections', err);
        }
    };

    // Handlers for sub-community collections
    const handleSubCommCollectionEditClick = (subCommUuid: string, collectionUuid: string) => {
        setSubCommunityCollections(prev => {
            const updated = { ...prev };
            updated[subCommUuid] = updated[subCommUuid].map(collection => {
                if (collection.uuid === collectionUuid) {
                    return { ...collection, isEditing: true, editedTitle: collection.metadata["dc.title"]?.[0]?.value || '' };
                }
                return collection;
            });
            return updated;
        });
    };

    const handleSubCommCollectionSaveClick = async (subCommUuid: string, collectionUuid: string) => {
        try {
            const collection = subCommunityCollections[subCommUuid]?.find(c => c.uuid === collectionUuid);
            if (!collection) return;
            const originalTitle = collection.metadata["dc.title"]?.[0]?.value || '';
            if (collection.editedTitle === originalTitle) {
                setSubCommunityCollections(prev => {
                    const updated = { ...prev };
                    updated[subCommUuid] = updated[subCommUuid].map(c => c.uuid === collectionUuid ? { ...c, isEditing: false } : c);
                    return updated;
                });
                return;
            }
            await editCollection(collectionUuid, collection.editedTitle || '');
            setSubCommunityCollections(prev => {
                const updated = { ...prev };
                updated[subCommUuid] = updated[subCommUuid].map(c => {
                    if (c.uuid === collectionUuid) {
                        return { ...c, isEditing: false, metadata: { ...c.metadata, "dc.title": [{ ...c.metadata["dc.title"][0], value: c.editedTitle || '' }] } };
                    }
                    return c;
                });
                return updated;
            });
        } catch (err) {
            console.error('Failed to update collection', err);
        }
    };

    const handleSubCommCollectionCancelClick = (subCommUuid: string, collectionUuid: string) => {
        setSubCommunityCollections(prev => {
            const updated = { ...prev };
            updated[subCommUuid] = updated[subCommUuid].map(collection => {
                if (collection.uuid === collectionUuid) {
                    return { ...collection, isEditing: false, editedTitle: collection.metadata["dc.title"]?.[0]?.value || '' };
                }
                return collection;
            });
            return updated;
        });
    };

    const handleSubCommCollectionTitleChange = (subCommUuid: string, collectionUuid: string, value: string) => {
        setSubCommunityCollections(prev => {
            const updated = { ...prev };
            updated[subCommUuid] = updated[subCommUuid].map(collection => {
                if (collection.uuid === collectionUuid) {
                    return { ...collection, editedTitle: value };
                }
                return collection;
            });
            return updated;
        });
    };

    const handleSubCommCollectionDeleteClick = (subCommUuid: string, collectionUuid: string) => {
        const collection = subCommunityCollections[subCommUuid]?.find(c => c.uuid === collectionUuid);
        if (!collection) return;
        setItemToDelete({
            type: 'collection',
            uuid: collectionUuid,
            communityUuid: subCommUuid,
            name: collection.metadata["dc.title"]?.[0]?.value || 'this collection'
        });
        setDeleteModalOpen(true);
    };

    const handleCancelDelete = () => {
        setDeleteModalOpen(false);
        setItemToDelete(null);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;

        try {
            if (itemToDelete.type === 'community') {
                await deleteCommunity(itemToDelete.uuid);
                setCommunities(communities.filter(community => community.uuid !== itemToDelete.uuid));
            } else if (itemToDelete.type === 'subcommunity' && itemToDelete.communityUuid) {
                await deleteCommunity(itemToDelete.uuid);
                setSubCommunities(prev => {
                    const updated = { ...prev };
                    updated[itemToDelete.communityUuid!] = updated[itemToDelete.communityUuid!].filter(
                        subComm => subComm.uuid !== itemToDelete.uuid
                    );
                    return updated;
                });
            } else if (itemToDelete.type === 'collection' && itemToDelete.communityUuid) {
                await deleteCollection(itemToDelete.uuid);
                // Try to delete from community collections
                setCollections(prev => {
                    const updatedCollections = { ...prev };
                    if (updatedCollections[itemToDelete.communityUuid!]) {
                        updatedCollections[itemToDelete.communityUuid!] =
                            updatedCollections[itemToDelete.communityUuid!].filter(
                                collection => collection.uuid !== itemToDelete.uuid
                            );
                    }
                    return updatedCollections;
                });
                // Also try to delete from sub-community collections
                setSubCommunityCollections(prev => {
                    const updated = { ...prev };
                    if (updated[itemToDelete.communityUuid!]) {
                        updated[itemToDelete.communityUuid!] = updated[itemToDelete.communityUuid!].filter(
                            collection => collection.uuid !== itemToDelete.uuid
                        );
                    }
                    return updated;
                });
            }
        } catch (err) {
            console.error('Failed to delete', err);
        } finally {
            setDeleteModalOpen(false);
            setItemToDelete(null);
        }
    };

    const handleCollectionPolicyClick = (communityUuid: string, collectionUuid: string) => {
        navigate(`/Policies/${collectionUuid}`);
    };

    const handleCommunityPolicyClick = (communityUuid: string) => {
        navigate(`/Policies/${communityUuid}`);
    };

    // Redirect to login if not authenticated
    if (loading) {
        return <Loader />;
    }
    
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Container className="top_padding">
            <Box display="flex" justifyContent="space-between" className="header_epeople" alignItems="center" mb={2}>
                <Typography variant="h4">Edit Community</Typography>

                <Box display="flex" gap={2}>
                    <div>
                        <Button variant="contained" color="secondary" onClick={handleButtonCommunity}>
                            <img className="collection_icon" src={iconsImgs.community} alt="community" />
                            Create Community
                        </Button>

                        {/* Modal */}
                        <TopCommunity
                            open={openCommunityModal}
                            handleClose={() => setOpenCommunityModal(false)}
                            onCommunityCreated={fetchCommunityData}
                        />
                    </div>
                    <div>
                        <Button variant="contained" color="success"
                            onClick={() => {
                                handleButtonClick();
                                setExpandedCommunity(null);
                            }} >
                            <img className="collection_icon" src={iconsImgs.collection} alt="collection" />
                            Create Collection
                        </Button>
                        <SelectCommunityModal open={modalOpen}
                            onClose={() => setModalOpen(false)}
                        />
                    </div>
                    <div>
                        <Button variant="contained" color="info"
                            onClick={() => setOpenSubCommunityModal(true)}>
                            <img className="collection_icon" src={iconsImgs.collection} alt="subcommunity" />
                            Create Sub-Community
                        </Button>
                        <SubCommunity
                            open={openSubCommunityModal}
                            handleClose={() => setOpenSubCommunityModal(false)}
                            parentCommunityId={null}
                            onSubCommunityCreated={fetchCommunityData}
                        />
                    </div>
                </Box>
            </Box>
            {isLoading && <Loader />}
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {!isLoading && !error && (
                <>
                    <TableContainer component={Paper} sx={{
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        overflow: "hidden",
                        marginTop: 2
                    }}>
                        <Table sx={{ mb: 2 }}>
                            <TableHead>
                                <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                                    <TableCell ><b>Communities</b></TableCell>
                                    <TableCell sx={{ display: 'flex', justifyContent: 'center' }}><b>Actions</b></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                            {communities.map((community) => (
                                <React.Fragment key={community.uuid}>
                                    <TableRow sx={{
                                        "&:hover": { backgroundColor: "#f0f0f0" },
                                        cursor: "pointer",
                                    }}
                                        onClick={(e) => handleShowCollection(community.uuid, e)}
                                    >
                                        <TableCell>
                                            {community.isEditing ? (
                                                <TextField
                                                    variant="outlined"
                                                    size="small"
                                                    value={community.editedTitle}
                                                    onClick={(e => e.stopPropagation())}
                                                    onChange={(e) => handleTitleChange(community.uuid, e.target.value)}
                                                    fullWidth
                                                />
                                            ) : (
                                                community.metadata["dc.title"]?.[0]?.value || 'No Title Available'
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                                {community.isEditing ? (
                                                    <Box >
                                                        <IconButton
                                                            className='btn_table'
                                                            color="primary"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleSaveClick(community.uuid)
                                                            }}
                                                            title="Save"
                                                        >
                                                            <img className="table_icon" src={iconsImgs.save} alt="Save" />
                                                        </IconButton>
                                                        <IconButton
                                                            className='btn_table'
                                                            color="secondary"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleCancelClick(community.uuid)
                                                            }}
                                                            title="Cancel"
                                                        >
                                                            <img className="table_icon" src={iconsImgs.cancel} alt="Cancel" />
                                                        </IconButton>
                                                    </Box>
                                                ) : (
                                                    <Box >
                                                        <IconButton
                                                            className='btn_table'
                                                            color="primary"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEditClick(community.uuid)
                                                            }}
                                                            title="Edit"
                                                        >
                                                            <img className="table_icon" src={iconsImgs.edit} alt="Edit" />
                                                        </IconButton>
                                                        <IconButton
                                                            className='btn_table_dlt'
                                                            color="error"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeleteClick(community.uuid)
                                                            }}
                                                            title="Delete"
                                                        >
                                                            <img className="table_icon" src={iconsImgs.remove} alt="Remove" />
                                                        </IconButton>
                                                        <IconButton
                                                            className='btn_table'
                                                            color="secondary"
                                                            onClick={() => handleCommunityPolicyClick(community.uuid)}
                                                            title="CommunityPolicy"
                                                        >
                                                            <img className="table_icon" src={iconsImgs.access} alt="Remove" />
                                                        </IconButton>
                                                        <IconButton
                                                            className='btn_table'
                                                            color="primary"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleShowCollection(community.uuid);
                                                            }}
                                                            title="View Collections"
                                                        >
                                                            {expandedCommunity === community.uuid ? <img className="table_icon" src={iconsImgs.minus} alt="Minus" /> : <img className="table_icon" src={iconsImgs.add} alt="Add" />}
                                                        </IconButton>
                                                    </Box>
                                                )}
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                    <TableRow >
                                        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                                            <Collapse in={expandedCommunity === community.uuid} timeout="auto" unmountOnExit>
                                                <Box margin={1}>
                                                    {/* Sub-Communities Section */}
                                                    <Typography variant="h6" gutterBottom component="div" sx={{ color: '#1976d2' }}>
                                                        Sub-Communities
                                                    </Typography>
                                                    <Table size="small" sx={{ mb: 3 }}>
                                                        <TableHead>
                                                            <TableRow sx={{ backgroundColor: "#e3f2fd" }}>
                                                                <TableCell><b>Sub-Community Name</b></TableCell>
                                                                <TableCell><b>Actions</b></TableCell>
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {subCommunities[community.uuid]?.length > 0 ? (
                                                                subCommunities[community.uuid]?.map((subComm) => (
                                                                    <React.Fragment key={subComm.uuid}>
                                                                    <TableRow sx={{ "&:hover": { backgroundColor: "#f0f0f0" }, cursor: "pointer" }}>
                                                                        <TableCell sx={{ fontStyle: 'italic' }}>
                                                                            {subComm.isEditing ? (
                                                                                <TextField value={subComm.editedTitle} onChange={(e) => handleSubCommunityTitleChange(community.uuid, subComm.uuid, e.target.value)} fullWidth size="small" />
                                                                            ) : (
                                                                                subComm.metadata?.["dc.title"]?.[0]?.value || 'No Title Available'
                                                                            )}
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            <Box>
                                                                                {subComm.isEditing ? (
                                                                                    <>
                                                                                        <IconButton className='btn_table' color="primary" onClick={() => handleSubCommunitySaveClick(community.uuid, subComm.uuid)} title="Save">
                                                                                            <img className="table_icon" src={iconsImgs.save} alt="Save" />
                                                                                        </IconButton>
                                                                                        <IconButton className='btn_table' color="secondary" onClick={() => handleSubCommunityCancelClick(community.uuid, subComm.uuid)} title="Cancel">
                                                                                            <img className="table_icon" src={iconsImgs.cancel} alt="Cancel" />
                                                                                        </IconButton>
                                                                                    </>
                                                                                ) : (
                                                                                    <Box>
                                                                                        <IconButton className='btn_table' color="primary" onClick={() => handleSubCommunityEditClick(community.uuid, subComm.uuid)} title="Edit">
                                                                                            <img className="table_icon" src={iconsImgs.edit} alt="Edit" />
                                                                                        </IconButton>
                                                                                        <IconButton className='btn_table' color="error" onClick={() => handleSubCommunityDeleteClick(community.uuid, subComm.uuid)} title="Delete">
                                                                                            <img className="table_icon" src={iconsImgs.remove} alt="Remove" />
                                                                                        </IconButton>
                                                                                        <IconButton className='btn_table' color="secondary" onClick={() => handleCommunityPolicyClick(subComm.uuid)} title="Policy">
                                                                                            <img className="table_icon" src={iconsImgs.access} alt="Policy" />
                                                                                        </IconButton>
                                                                                        <IconButton className='btn_table' color="primary" onClick={(e) => handleExpandSubCommunity(subComm.uuid, e)} title="View Collections">
                                                                                            {expandedSubCommunity === subComm.uuid ? <img className="table_icon" src={iconsImgs.minus} alt="Minus" /> : <img className="table_icon" src={iconsImgs.add} alt="Add" />}
                                                                                        </IconButton>
                                                                                    </Box>
                                                                                )}
                                                                            </Box>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                    {/* Sub-community's Collections */}
                                                                    <TableRow>
                                                                        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={2}>
                                                                            <Collapse in={expandedSubCommunity === subComm.uuid} timeout="auto" unmountOnExit>
                                                                                <Box sx={{ margin: 1, marginLeft: 2, padding: 1, backgroundColor: '#fff8e1', borderLeft: '3px solid #ff9800', borderRadius: '4px' }}>
                                                                                    <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', color: '#e65100' }}>
                                                                                        Collections in "{subComm.metadata?.["dc.title"]?.[0]?.value}"
                                                                                    </Typography>
                                                                                    <Table size="small">
                                                                                        <TableHead>
                                                                                            <TableRow sx={{ backgroundColor: "#ffe0b2" }}>
                                                                                                <TableCell><b>Collection Name</b></TableCell>
                                                                                                <TableCell><b>Actions</b></TableCell>
                                                                                            </TableRow>
                                                                                        </TableHead>
                                                                                        <TableBody>
                                                                                            {subCommunityCollections[subComm.uuid]?.length > 0 ? (
                                                                                                subCommunityCollections[subComm.uuid]?.map((coll) => (
                                                                                                    <TableRow key={coll.uuid} sx={{ "&:hover": { backgroundColor: "#fff3e0" } }}>
                                                                                                        <TableCell>
                                                                                                            {coll.isEditing ? (
                                                                                                                <TextField value={coll.editedTitle} onChange={(e) => handleSubCommCollectionTitleChange(subComm.uuid, coll.uuid, e.target.value)} fullWidth size="small" />
                                                                                                            ) : (
                                                                                                                coll.metadata["dc.title"]?.[0]?.value || 'No Title'
                                                                                                            )}
                                                                                                        </TableCell>
                                                                                                        <TableCell>
                                                                                                            {coll.isEditing ? (
                                                                                                                <Box>
                                                                                                                    <IconButton className='btn_table' color="primary" onClick={() => handleSubCommCollectionSaveClick(subComm.uuid, coll.uuid)} title="Save">
                                                                                                                        <img className="table_icon" src={iconsImgs.save} alt="Save" />
                                                                                                                    </IconButton>
                                                                                                                    <IconButton className='btn_table' color="secondary" onClick={() => handleSubCommCollectionCancelClick(subComm.uuid, coll.uuid)} title="Cancel">
                                                                                                                        <img className="table_icon" src={iconsImgs.cancel} alt="Cancel" />
                                                                                                                    </IconButton>
                                                                                                                </Box>
                                                                                                            ) : (
                                                                                                                <Box>
                                                                                                                    <IconButton className='btn_table' color="primary" onClick={() => handleSubCommCollectionEditClick(subComm.uuid, coll.uuid)} title="Edit">
                                                                                                                        <img className="table_icon" src={iconsImgs.edit} alt="Edit" />
                                                                                                                    </IconButton>
                                                                                                                    <IconButton className='btn_table' color="error" onClick={() => handleSubCommCollectionDeleteClick(subComm.uuid, coll.uuid)} title="Delete">
                                                                                                                        <img className="table_icon" src={iconsImgs.remove} alt="Remove" />
                                                                                                                    </IconButton>
                                                                                                                    <IconButton className='btn_table' color="secondary" onClick={() => handleCollectionPolicyClick(subComm.uuid, coll.uuid)} title="Policy">
                                                                                                                        <img className="table_icon" src={iconsImgs.access} alt="Policy" />
                                                                                                                    </IconButton>
                                                                                                                </Box>
                                                                                                            )}
                                                                                                        </TableCell>
                                                                                                    </TableRow>
                                                                                                ))
                                                                                            ) : (
                                                                                                <TableRow>
                                                                                                    <TableCell colSpan={2} sx={{ textAlign: 'center', color: '#666' }}>No collections in this sub-community</TableCell>
                                                                                                </TableRow>
                                                                                            )}
                                                                                        </TableBody>
                                                                                    </Table>
                                                                                </Box>
                                                                            </Collapse>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                </React.Fragment>
                                                                ))
                                                            ) : (
                                                                <TableRow>
                                                                    <TableCell colSpan={2} sx={{ textAlign: 'center', color: '#666' }}>No sub-communities available</TableCell>
                                                                </TableRow>
                                                            )}
                                                        </TableBody>
                                                    </Table>

                                                    {/* Collections Section */}
                                                    <Typography variant="h6" gutterBottom component="div" sx={{ color: '#2e7d32' }}>
                                                        Collections
                                                    </Typography>
                                                    <Table size="small">
                                                        <TableHead>
                                                            <TableRow sx={{ backgroundColor: "#e8f5e9" }}>
                                                                <TableCell><b>Collection Name</b></TableCell>
                                                                <TableCell><b>Actions</b></TableCell>
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {collections[community.uuid]?.length > 0 ? (
                                                                collections[community.uuid]?.map((collection) => (
                                                                <TableRow
                                                                    sx={{
                                                                        "&:hover": { backgroundColor: "#f0f0f0" },
                                                                        cursor: "pointer",
                                                                    }}
                                                                    key={collection.uuid}>
                                                                    <TableCell>
                                                                        {collection.isEditing ? (
                                                                            <TextField
                                                                                value={collection.editedTitle}
                                                                                onChange={(e) => handleCollectionTitleChange(community.uuid, collection.uuid, e.target.value)}
                                                                                fullWidth
                                                                                size="small"
                                                                            />
                                                                        ) : (
                                                                            collection.metadata["dc.title"]?.[0]?.value || 'No Title Available'
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Box>
                                                                            {collection.isEditing ? (
                                                                                <>
                                                                                    <IconButton
                                                                                        className='btn_table'
                                                                                        color="primary"
                                                                                        onClick={() => handleCollectionSaveClick(community.uuid, collection.uuid)}
                                                                                        title="Save"
                                                                                    >
                                                                                        <img className="table_icon" src={iconsImgs.save} alt="Save" />
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        className='btn_table'
                                                                                        color="secondary"
                                                                                        onClick={() => handleCollectionCancelClick(community.uuid, collection.uuid)}
                                                                                        title="Cancel"
                                                                                    >
                                                                                        <img className="table_icon" src={iconsImgs.cancel} alt="Cancel" />
                                                                                    </IconButton>
                                                                                </>
                                                                            ) : (
                                                                                <Box>
                                                                                    <IconButton
                                                                                        className='btn_table'
                                                                                        color="primary"
                                                                                        onClick={() => handleCollectionEditClick(community.uuid, collection.uuid)}
                                                                                        title="Edit"
                                                                                    >
                                                                                        <img className="table_icon" src={iconsImgs.edit} alt="Edit" />
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        className='btn_table'
                                                                                        color="error"
                                                                                        onClick={() => handleCollectionDeleteClick(community.uuid, collection.uuid)}
                                                                                        title="Delete"
                                                                                    >
                                                                                        <img className="table_icon" src={iconsImgs.remove} alt="Remove" />
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        className='btn_table'
                                                                                        color="secondary"
                                                                                        onClick={() => handleCollectionPolicyClick(community.uuid, collection.uuid)}
                                                                                        title="CollectionPolicy"
                                                                                    >
                                                                                        <img className="table_icon" src={iconsImgs.access} alt="Policy" />
                                                                                    </IconButton>
                                                                                </Box>
                                                                            )}
                                                                        </Box>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                            ) : (
                                                                <TableRow>
                                                                    <TableCell colSpan={2} sx={{ textAlign: 'center', color: '#666' }}>No collections available</TableCell>
                                                                </TableRow>
                                                            )}
                                                        </TableBody>
                                                    </Table>
                                                </Box>
                                            </Collapse>
                                        </TableCell>
                                    </TableRow>
                                </React.Fragment>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                </>
            )}
            <Dialog
                open={deleteModalOpen}
                onClose={handleCancelDelete}
            >
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete {itemToDelete?.type === 'subcommunity' ? 'sub-community' : itemToDelete?.type} "{itemToDelete?.name}"?
                        <br />
                        This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelDelete} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleConfirmDelete} color="error">
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}

export default EditCommunity;