// CoachingCenterAdmin.js - Updated for Real API Data with Image Support
import React, { useState, useEffect } from 'react';

const CoachingCenterAdmin = () => {
    // API Base URL
    const baseUrl = 'http://ec2-13-202-53-68.ap-south-1.compute.amazonaws.com:3000/api';

    // Center form state
    const [centerForm, setCenterForm] = useState({
        name: '',
        description: '',
        website: '',
        contact_number: '',
        email: '',
        established_year: '',
        verified: false,
        overall_rating: '',
        rank: '',
        city_id: '',
        address: '',
        latitude: '',
        longitude: '',
        created_by: ''
    });

    // Image states
    const [thumbnailImage, setThumbnailImage] = useState(null);
    const [galleryImages, setGalleryImages] = useState([]);
    const [thumbnailPreview, setThumbnailPreview] = useState('');
    const [galleryPreviews, setGalleryPreviews] = useState([]);

    // Rank form state
    const [rankForm, setRankForm] = useState({
        rank_type: 'city',
        location_id: '',
        rank: '',
        score: '',
        reason: '',
        ranking_date: new Date().toISOString().split('T')[0]
    });

    // UI state
    const [includeRank, setIncludeRank] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState(''); // 'success' or 'error'
    const [centers, setCenters] = useState([]);
    const [topRated, setTopRated] = useState([]);
    const [verifiedCenters, setVerifiedCenters] = useState([]);
    const [stats, setStats] = useState({});
    const [showList, setShowList] = useState(false);
    const [viewMode, setViewMode] = useState('stats'); // Changed default to 'stats'
    const [showAddForm, setShowAddForm] = useState(false); // Added state for modal
    const [showEditForm, setShowEditForm] = useState(false); // Added state for edit modal
    const [editingCenter, setEditingCenter] = useState(null); // Currently editing center

    // Fetch all data on component mount
    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const responses = await Promise.all([
                fetch(`${baseUrl}/coaching-centers/`),
                fetch(`${baseUrl}/coaching-centers/top-rated/10`),
                fetch(`${baseUrl}/coaching-centers/verified/list`),
                fetch(`${baseUrl}/coaching-centers/stats/overview`)
            ]);

            if (responses[0].ok) {
                const allCenters = await responses[0].json();
                setCenters(allCenters);
            }

            if (responses[1].ok) {
                const topRatedData = await responses[1].json();
                setTopRated(topRatedData);
            }

            if (responses[2].ok) {
                const verifiedData = await responses[2].json();
                setVerifiedCenters(verifiedData);
            }

            if (responses[3].ok) {
                const statsData = await responses[3].json();
                setStats(statsData);
            }
        } catch (err) {
            console.error('Error fetching data:', err);
            setMessage('Error loading data: ' + err.message);
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    const handleCenterChange = (e) => {
        const { name, value, type, checked } = e.target;
        setCenterForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleRankChange = (e) => {
        const { name, value } = e.target;
        setRankForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle thumbnail image selection
    const handleThumbnailChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setThumbnailImage(file);
            const reader = new FileReader();
            reader.onload = (e) => setThumbnailPreview(e.target.result);
            reader.readAsDataURL(file);
        }
    };

    // Handle gallery images selection
    const handleGalleryImagesChange = (e) => {
        const files = Array.from(e.target.files);
        setGalleryImages(prev => [...prev, ...files]);
        
        // Create previews
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                setGalleryPreviews(prev => [...prev, e.target.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    // Remove thumbnail
    const removeThumbnail = () => {
        setThumbnailImage(null);
        setThumbnailPreview('');
    };

    // Remove gallery image
    const removeGalleryImage = (index) => {
        setGalleryImages(prev => prev.filter((_, i) => i !== index));
        setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
    };

    // Open edit form
    const openEditForm = (center) => {
        setEditingCenter(center);
        setCenterForm({
            name: center.name || '',
            description: center.description || '',
            website: center.website || '',
            contact_number: center.contact_number || '',
            email: center.email || '',
            established_year: center.established_year || '',
            verified: center.verified || false,
            overall_rating: center.overall_rating || '',
            rank: center.rank || '',
            city_id: center.city_id || '',
            address: center.address || '',
            latitude: center.latitude || '',
            longitude: center.longitude || '',
            created_by: center.created_by || ''
        });
        
        // Set existing thumbnail preview
        if (center.thumbnail_image) {
            setThumbnailPreview(center.thumbnail_image);
        }
        
        // Set existing gallery previews
        if (center.images && center.images.length > 0) {
            setGalleryPreviews(center.images);
        }
        
        setShowEditForm(true);
    };

    // Close edit form
    const closeEditForm = () => {
        setShowEditForm(false);
        setEditingCenter(null);
        setCenterForm({
            name: '',
            description: '',
            website: '',
            contact_number: '',
            email: '',
            established_year: '',
            verified: false,
            overall_rating: '',
            rank: '',
            city_id: '',
            address: '',
            latitude: '',
            longitude: '',
            created_by: ''
        });
        setThumbnailImage(null);
        setThumbnailPreview('');
        setGalleryImages([]);
        setGalleryPreviews([]);
    };

    const validateForm = () => {
        if (!centerForm.name.trim()) {
            setMessage('Center name is required');
            setMessageType('error');
            return false;
        }

        if (includeRank) {
            if (!rankForm.location_id.trim() || !rankForm.rank) {
                setMessage('Location ID and rank are required for ranking');
                setMessageType('error');
                return false;
            }
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        setLoading(true);
        setMessage('');

        try {
            // Create FormData for file upload
            const formData = new FormData();
            
            // Add all text fields
            Object.keys(centerForm).forEach(key => {
                if (centerForm[key] !== '' && centerForm[key] !== null) {
                    formData.append(key, centerForm[key]);
                }
            });

            // Add thumbnail image if selected
            if (thumbnailImage) {
                formData.append('thumbnail_image', thumbnailImage);
            }

            // Add gallery images if selected
            galleryImages.forEach(image => {
                formData.append('images', image);
            });

            // Create coaching center with images
            const centerResponse = await fetch(`${baseUrl}/coaching-centers/add`, {
                method: 'POST',
                body: formData // Don't set Content-Type, let browser set it with boundary
            });

            if (!centerResponse.ok) {
                const errorData = await centerResponse.json();
                throw new Error(errorData.error || 'Failed to create coaching center');
            }

            const centerData = await centerResponse.json();
            
            // Create rank if checkbox is checked
            if (includeRank) {
                const rankResponse = await fetch(`${baseUrl}/coaching-center-ranks/add`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        ...rankForm,
                        coaching_center_id: centerData.id,
                        location_id: parseInt(rankForm.location_id),
                        rank: parseInt(rankForm.rank),
                        score: rankForm.score ? parseFloat(rankForm.score) : null
                    })
                });

                if (!rankResponse.ok) {
                    const errorData = await rankResponse.json();
                    throw new Error(errorData.error || 'Failed to create ranking');
                }
            }

            setMessage(`Coaching center created successfully${includeRank ? ' with ranking' : ''}!`);
            setMessageType('success');
            
            // Reset forms and images
            setCenterForm({
                name: '',
                description: '',
                website: '',
                contact_number: '',
                email: '',
                established_year: '',
                verified: false,
                overall_rating: '',
                rank: '',
                city_id: '',
                address: '',
                latitude: '',
                longitude: '',
                created_by: ''
            });
            
            setRankForm({
                rank_type: 'city',
                location_id: '',
                rank: '',
                score: '',
                reason: '',
                ranking_date: new Date().toISOString().split('T')[0]
            });

            // Reset images
            setThumbnailImage(null);
            setThumbnailPreview('');
            setGalleryImages([]);
            setGalleryPreviews([]);
            setIncludeRank(false);
            setShowAddForm(false); // Close modal after success
            fetchAllData(); // Refresh all data

        } catch (err) {
            setMessage(`Error: ${err.message}`);
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    // Handle edit form submission
    const handleEditSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        setLoading(true);
        setMessage('');

        try {
            // Create FormData for file upload
            const formData = new FormData();
            
            // Add all text fields
            Object.keys(centerForm).forEach(key => {
                if (centerForm[key] !== '' && centerForm[key] !== null) {
                    formData.append(key, centerForm[key]);
                }
            });

            // Add thumbnail image if selected (new one)
            if (thumbnailImage) {
                formData.append('thumbnail_image', thumbnailImage);
            }

            // Add gallery images if selected (new ones)
            galleryImages.forEach(image => {
                formData.append('images', image);
            });

            // Append new images to existing ones
            formData.append('append_images', 'true');

            // Update coaching center with images
            const centerResponse = await fetch(`${baseUrl}/coaching-centers/${editingCenter.id}/with-images`, {
                method: 'PUT',
                body: formData
            });

            if (!centerResponse.ok) {
                const errorData = await centerResponse.json();
                throw new Error(errorData.error || 'Failed to update coaching center');
            }

            setMessage('Coaching center updated successfully!');
            setMessageType('success');
            
            closeEditForm();
            fetchAllData(); // Refresh all data

        } catch (err) {
            setMessage(`Error: ${err.message}`);
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    const deleteCenter = async (id) => {
        if (!window.confirm('Are you sure you want to delete this center?')) return;

        try {
            const response = await fetch(`${baseUrl}/coaching-centers/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                setMessage('Center deleted successfully');
                setMessageType('success');
                fetchAllData();
            } else {
                throw new Error('Failed to delete center');
            }
        } catch (err) {
            setMessage(`Error: ${err.message}`);
            setMessageType('error');
        }
    };

    const toggleVerification = async (id, currentStatus) => {
        try {
            const response = await fetch(`${baseUrl}/coaching-centers/${id}/verify`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ verified: !currentStatus })
            });

            if (response.ok) {
                fetchAllData();
                setMessage('Verification status updated');
                setMessageType('success');
            } else {
                throw new Error('Failed to update verification');
            }
        } catch (err) {
            setMessage(`Error: ${err.message}`);
            setMessageType('error');
        }
    };

    // Clear message after 5 seconds
    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage('');
                setMessageType('');
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h1>Coaching Center Management</h1>
                <button 
                    onClick={() => setShowAddForm(true)}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        fontWeight: 'bold'
                    }}
                >
                    + Add New Center
                </button>
            </div>
            
            {/* Navigation Tabs */}
            <div style={{ marginBottom: '20px', borderBottom: '1px solid #ddd' }}>
                <button 
                    onClick={() => setViewMode('stats')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: viewMode === 'stats' ? '#007bff' : 'transparent',
                        color: viewMode === 'stats' ? 'white' : '#007bff',
                        border: 'none',
                        borderBottom: viewMode === 'stats' ? '3px solid #007bff' : '3px solid transparent',
                        cursor: 'pointer',
                        marginRight: '10px'
                    }}
                >
                    Statistics
                </button>
                <button 
                    onClick={() => setViewMode('list')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: viewMode === 'list' ? '#007bff' : 'transparent',
                        color: viewMode === 'list' ? 'white' : '#007bff',
                        border: 'none',
                        borderBottom: viewMode === 'list' ? '3px solid #007bff' : '3px solid transparent',
                        cursor: 'pointer',
                        marginRight: '10px'
                    }}
                >
                    All Centers ({centers.length})
                </button>
            </div>

            {/* Message display */}
            {message && (
                <div style={{
                    padding: '15px',
                    marginBottom: '20px',
                    backgroundColor: messageType === 'success' ? '#d4edda' : '#f8d7da',
                    color: messageType === 'success' ? '#155724' : '#721c24',
                    border: `1px solid ${messageType === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
                    borderRadius: '5px',
                    fontSize: '14px'
                }}>
                    {message}
                </div>
            )}

            {/* Statistics View */}
            {viewMode === 'stats' && (
                <div>
                    <h2>Dashboard Statistics</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                        <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', textAlign: 'center' }}>
                            <h3 style={{ margin: '0 0 10px 0', color: '#007bff' }}>{centers.length}</h3>
                            <p style={{ margin: 0, fontWeight: 'bold' }}>Total Centers</p>
                        </div>
                        <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', textAlign: 'center' }}>
                            <h3 style={{ margin: '0 0 10px 0', color: '#28a745' }}>{verifiedCenters.length}</h3>
                            <p style={{ margin: 0, fontWeight: 'bold' }}>Verified Centers</p>
                        </div>
                        <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', textAlign: 'center' }}>
                            <h3 style={{ margin: '0 0 10px 0', color: '#ffc107' }}>{topRated.length}</h3>
                            <p style={{ margin: 0, fontWeight: 'bold' }}>Top Rated Centers</p>
                        </div>
                    </div>

                    <h3>Top Rated Centers</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8f9fa' }}>
                                    <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Image</th>
                                    <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Rank</th>
                                    <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Name</th>
                                    <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Rating</th>
                                    <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Location</th>
                                    <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topRated.map((center, index) => (
                                    <tr key={center.id}>
                                        <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                            {center.thumbnail_image ? (
                                                <img 
                                                    src={center.thumbnail_image} 
                                                    alt={center.name}
                                                    style={{ 
                                                        width: '50px', 
                                                        height: '50px', 
                                                        objectFit: 'cover', 
                                                        borderRadius: '4px' 
                                                    }} 
                                                />
                                            ) : (
                                                <div style={{ 
                                                    width: '50px', 
                                                    height: '50px', 
                                                    backgroundColor: '#f0f0f0', 
                                                    borderRadius: '4px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '12px',
                                                    color: '#666'
                                                }}>
                                                    No Image
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                            <strong>#{center.rank || index + 1}</strong>
                                        </td>
                                        <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                            <strong>{center.name}</strong>
                                        </td>
                                        <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                            <span style={{ 
                                                backgroundColor: '#ffc107', 
                                                color: 'white', 
                                                padding: '4px 8px', 
                                                borderRadius: '4px',
                                                fontSize: '12px'
                                            }}>
                                                {center.overall_rating} ⭐
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                            {center.address}
                                        </td>
                                        <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                            <span style={{ 
                                                backgroundColor: center.verified ? '#28a745' : '#6c757d',
                                                color: 'white', 
                                                padding: '4px 8px', 
                                                borderRadius: '4px',
                                                fontSize: '12px'
                                            }}>
                                                {center.verified ? 'Verified' : 'Unverified'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
                <div>
                    <h2>All Coaching Centers ({centers.length})</h2>
                    {centers.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <p>No centers found. Create your first center using the form.</p>
                            <button 
                                onClick={() => setShowAddForm(true)}
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: '#007bff',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                Add First Center
                            </button>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f8f9fa' }}>
                                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Image</th>
                                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Name</th>
                                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Contact</th>
                                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Rating</th>
                                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Established</th>
                                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Status</th>
                                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {centers.map((center) => (
                                        <tr key={center.id}>
                                            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                                {center.thumbnail_image ? (
                                                    <img 
                                                        src={center.thumbnail_image} 
                                                        alt={center.name}
                                                        style={{ 
                                                            width: '60px', 
                                                            height: '60px', 
                                                            objectFit: 'cover', 
                                                            borderRadius: '4px' 
                                                        }} 
                                                    />
                                                ) : (
                                                    <div style={{ 
                                                        width: '60px', 
                                                        height: '60px', 
                                                        backgroundColor: '#f0f0f0', 
                                                        borderRadius: '4px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '12px',
                                                        color: '#666'
                                                    }}>
                                                        No Image
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                                <strong>{center.name}</strong>
                                                {center.description && <br />}
                                                {center.description && <small style={{ color: '#666' }}>
                                                    {center.description.length > 50 ? 
                                                        center.description.substring(0, 50) + '...' : 
                                                        center.description
                                                    }
                                                </small>}
                                                {center.images && center.images.length > 0 && (
                                                    <div style={{ marginTop: '5px' }}>
                                                        <small style={{ 
                                                            backgroundColor: '#e9ecef', 
                                                            padding: '2px 6px', 
                                                            borderRadius: '3px',
                                                            fontSize: '11px'
                                                        }}>
                                                            {center.images.length} image{center.images.length > 1 ? 's' : ''}
                                                        </small>
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                                {center.contact_number && <div>{center.contact_number}</div>}
                                                {center.email && <small>{center.email}</small>}
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                                {center.overall_rating ? 
                                                    <span style={{ 
                                                        backgroundColor: '#ffc107', 
                                                        color: 'white', 
                                                        padding: '4px 8px', 
                                                        borderRadius: '4px',
                                                        fontSize: '12px'
                                                    }}>
                                                        {center.overall_rating} ⭐
                                                    </span> : 
                                                    <span style={{ color: '#666' }}>No rating</span>
                                                }
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                                {center.established_year || 'N/A'}
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                                <button
                                                    onClick={() => toggleVerification(center.id, center.verified)}
                                                    style={{
                                                        padding: '5px 10px',
                                                        backgroundColor: center.verified ? '#28a745' : '#6c757d',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    {center.verified ? 'Verified' : 'Unverified'}
                                                </button>
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                                <button
                                                    onClick={() => openEditForm(center)}
                                                    style={{
                                                        padding: '5px 10px',
                                                        backgroundColor: '#007bff',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '12px',
                                                        marginRight: '5px'
                                                    }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => deleteCenter(center.id)}
                                                    style={{
                                                        padding: '5px 10px',
                                                        backgroundColor: '#dc3545',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Add Center Modal */}
            {showAddForm && (
                <div style={{
                    position: 'fixed',
                    top: '0',
                    left: '0',
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    zIndex: '1000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '20px',
                        borderRadius: '8px',
                        width: '90%',
                        maxWidth: '900px',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2>Create New Coaching Center</h2>
                            <button
                                onClick={() => setShowAddForm(false)}
                                style={{
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    fontSize: '24px',
                                    cursor: 'pointer',
                                    color: '#666'
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {/* Image Upload Section */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Images</legend>
                                
                                {/* Thumbnail Upload */}
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Thumbnail Image</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleThumbnailChange}
                                        style={{ marginBottom: '10px' }}
                                    />
                                    {thumbnailPreview && (
                                        <div style={{ marginTop: '10px' }}>
                                            <img 
                                                src={thumbnailPreview} 
                                                alt="Thumbnail preview" 
                                                style={{ 
                                                    width: '100px', 
                                                    height: '100px', 
                                                    objectFit: 'cover', 
                                                    borderRadius: '4px',
                                                    border: '1px solid #ddd'
                                                }} 
                                            />
                                            <button
                                                type="button"
                                                onClick={removeThumbnail}
                                                style={{
                                                    marginLeft: '10px',
                                                    padding: '5px 10px',
                                                    backgroundColor: '#dc3545',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '3px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Gallery Images Upload */}
                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Gallery Images (Multiple)</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleGalleryImagesChange}
                                        style={{ marginBottom: '10px' }}
                                    />
                                    {galleryPreviews.length > 0 && (
                                        <div style={{ 
                                            marginTop: '10px',
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                                            gap: '10px'
                                        }}>
                                            {galleryPreviews.map((preview, index) => (
                                                <div key={index} style={{ position: 'relative' }}>
                                                    <img 
                                                        src={preview} 
                                                        alt={`Gallery preview ${index + 1}`} 
                                                        style={{
                                                            width: '80px', 
                                                            height: '80px', 
                                                            objectFit: 'cover', 
                                                            borderRadius: '4px',
                                                            border: '1px solid #ddd'
                                                        }} 
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeGalleryImage(index)}
                                                        style={{
                                                            position: 'absolute',
                                                            top: '-5px',
                                                            right: '-5px',
                                                            width: '20px',
                                                            height: '20px',
                                                            backgroundColor: '#dc3545',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '50%',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </fieldset>

                            {/* Basic Information */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Basic Information</legend>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Center Name *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={centerForm.name}
                                            onChange={handleCenterChange}
                                            required
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>City ID</label>
                                        <input
                                            type="number"
                                            name="city_id"
                                            value={centerForm.city_id}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 1"
                                        />
                                    </div>
                                </div>

                                <div style={{ marginTop: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Description</label>
                                    <textarea
                                        name="description"
                                        value={centerForm.description}
                                        onChange={handleCenterChange}
                                        rows="3"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                        placeholder="Describe the coaching center..."
                                    />
                                </div>
                            </fieldset>

                            {/* Contact Information */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Contact Information</legend>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Contact Number</label>
                                        <input
                                            type="tel"
                                            name="contact_number"
                                            value={centerForm.contact_number}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 9876543210"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={centerForm.email}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="contact@center.com"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Website</label>
                                        <input
                                            type="url"
                                            name="website"
                                            value={centerForm.website}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="https://center.com"
                                        />
                                    </div>
                                </div>
                            </fieldset>

                            {/* Details */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Details</legend>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Established Year</label>
                                        <input
                                            type="number"
                                            name="established_year"
                                            value={centerForm.established_year}
                                            onChange={handleCenterChange}
                                            min="1900"
                                            max={new Date().getFullYear()}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 2000"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Overall Rating (0-5)</label>
                                        <input
                                            type="number"
                                            name="overall_rating"
                                            value={centerForm.overall_rating}
                                            onChange={handleCenterChange}
                                            min="0"
                                            max="5"
                                            step="0.1"
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 4.5"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rank</label>
                                        <input
                                            type="number"
                                            name="rank"
                                            value={centerForm.rank}
                                            onChange={handleCenterChange}
                                            min="1"
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 1"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Created By (User ID)</label>
                                        <input
                                            type="number"
                                            name="created_by"
                                            value={centerForm.created_by}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 1"
                                        />
                                    </div>
                                </div>

                                <div style={{ marginTop: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Address</label>
                                    <textarea
                                        name="address"
                                        value={centerForm.address}
                                        onChange={handleCenterChange}
                                        rows="2"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                        placeholder="Complete address..."
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Latitude</label>
                                        <input
                                            type="number"
                                            name="latitude"
                                            value={centerForm.latitude}
                                            onChange={handleCenterChange}
                                            step="any"
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 28.6139"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Longitude</label>
                                        <input
                                            type="number"
                                            name="longitude"
                                            value={centerForm.longitude}
                                            onChange={handleCenterChange}
                                            step="any"
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 77.2090"
                                        />
                                    </div>
                                </div>

                                <div style={{ marginTop: '15px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>
                                        <input
                                            type="checkbox"
                                            name="verified"
                                            checked={centerForm.verified}
                                            onChange={handleCenterChange}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Verified Center
                                    </label>
                                </div>
                            </fieldset>

                            {/* Ranking Section */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>
                                    <label style={{ display: 'flex', alignItems: 'center' }}>
                                        <input
                                            type="checkbox"
                                            checked={includeRank}
                                            onChange={(e) => setIncludeRank(e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Include Ranking Information
                                    </label>
                                </legend>
                                
                                {includeRank && (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rank Type *</label>
                                            <select
                                                name="rank_type"
                                                value={rankForm.rank_type}
                                                onChange={handleRankChange}
                                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            >
                                                <option value="city">City</option>
                                                <option value="area">Area</option>
                                                <option value="state">State</option>
                                            </select>
                                        </div>
                                        
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Location ID *</label>
                                            <input
                                                type="number"
                                                name="location_id"
                                                value={rankForm.location_id}
                                                onChange={handleRankChange}
                                                required={includeRank}
                                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                                placeholder="e.g., 1"
                                            />
                                        </div>
                                        
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rank Position *</label>
                                            <input
                                                type="number"
                                                name="rank"
                                                value={rankForm.rank}
                                                onChange={handleRankChange}
                                                min="1"
                                                required={includeRank}
                                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                                placeholder="e.g., 1"
                                            />
                                        </div>
                                        
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Score</label>
                                            <input
                                                type="number"
                                                name="score"
                                                value={rankForm.score}
                                                onChange={handleRankChange}
                                                step="0.01"
                                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                                placeholder="e.g., 95.5"
                                            />
                                        </div>
                                        
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ranking Date</label>
                                            <input
                                                type="date"
                                                name="ranking_date"
                                                value={rankForm.ranking_date}
                                                onChange={handleRankChange}
                                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            />
                                        </div>
                                        
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Reason</label>
                                            <textarea
                                                name="reason"
                                                value={rankForm.reason}
                                                onChange={handleRankChange}
                                                rows="2"
                                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                                placeholder="Reason for this ranking..."
                                            />
                                        </div>
                                    </div>
                                )}
                            </fieldset>

                            {/* Submit Buttons */}
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowAddForm(false)}
                                    style={{
                                        padding: '10px 20px',
                                        backgroundColor: '#6c757d',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    style={{
                                        padding: '10px 20px',
                                        backgroundColor: loading ? '#6c757d' : '#28a745',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: loading ? 'not-allowed' : 'pointer',
                                        fontSize: '16px',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    {loading ? 'Creating...' : 'Create Center'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Center Modal */}
            {showEditForm && editingCenter && (
                <div style={{
                    position: 'fixed',
                    top: '0',
                    left: '0',
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    zIndex: '1000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '20px',
                        borderRadius: '8px',
                        width: '90%',
                        maxWidth: '900px',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2>Edit Coaching Center: {editingCenter.name}</h2>
                            <button
                                onClick={closeEditForm}
                                style={{
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    fontSize: '24px',
                                    cursor: 'pointer',
                                    color: '#666'
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit}>
                            {/* Current Images Display */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Current Images</legend>
                                
                                {/* Current Thumbnail */}
                                {editingCenter.thumbnail_image && (
                                    <div style={{ marginBottom: '15px' }}>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Current Thumbnail</label>
                                        <img 
                                            src={editingCenter.thumbnail_image} 
                                            alt="Current thumbnail" 
                                            style={{ 
                                                width: '120px', 
                                                height: '120px', 
                                                objectFit: 'cover', 
                                                borderRadius: '4px',
                                                border: '1px solid #ddd'
                                            }} 
                                        />
                                    </div>
                                )}

                                {/* Current Gallery Images */}
                                {editingCenter.images && editingCenter.images.length > 0 && (
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                                            Current Gallery ({editingCenter.images.length} images)
                                        </label>
                                        <div style={{ 
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                                            gap: '10px',
                                            marginBottom: '15px'
                                        }}>
                                            {editingCenter.images.map((imageUrl, index) => (
                                                <img 
                                                    key={index}
                                                    src={imageUrl} 
                                                    alt={`Gallery image ${index + 1}`} 
                                                    style={{
                                                        width: '80px', 
                                                        height: '80px', 
                                                        objectFit: 'cover', 
                                                        borderRadius: '4px',
                                                        border: '1px solid #ddd'
                                                    }} 
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </fieldset>

                            {/* New Images Upload Section */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Add New Images</legend>
                                
                                {/* New Thumbnail Upload */}
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                                        New Thumbnail Image (will replace current)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleThumbnailChange}
                                        style={{ marginBottom: '10px' }}
                                    />
                                    {thumbnailImage && thumbnailPreview && (
                                        <div style={{ marginTop: '10px' }}>
                                            <img 
                                                src={thumbnailPreview} 
                                                alt="New thumbnail preview" 
                                                style={{ 
                                                    width: '100px', 
                                                    height: '100px', 
                                                    objectFit: 'cover', 
                                                    borderRadius: '4px',
                                                    border: '1px solid #ddd'
                                                }} 
                                            />
                                            <button
                                                type="button"
                                                onClick={removeThumbnail}
                                                style={{
                                                    marginLeft: '10px',
                                                    padding: '5px 10px',
                                                    backgroundColor: '#dc3545',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '3px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* New Gallery Images Upload */}
                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                                        Add Gallery Images (will be added to existing)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleGalleryImagesChange}
                                        style={{ marginBottom: '10px' }}
                                    />
                                    {galleryImages.length > 0 && (
                                        <div style={{ 
                                            marginTop: '10px',
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                                            gap: '10px'
                                        }}>
                                            {galleryPreviews.slice(-galleryImages.length).map((preview, index) => (
                                                <div key={index} style={{ position: 'relative' }}>
                                                    <img 
                                                        src={preview} 
                                                        alt={`New gallery preview ${index + 1}`} 
                                                        style={{
                                                            width: '80px', 
                                                            height: '80px', 
                                                            objectFit: 'cover', 
                                                            borderRadius: '4px',
                                                            border: '1px solid #ddd'
                                                        }} 
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeGalleryImage(galleryImages.length - galleryImages.length + index)}
                                                        style={{
                                                            position: 'absolute',
                                                            top: '-5px',
                                                            right: '-5px',
                                                            width: '20px',
                                                            height: '20px',
                                                            backgroundColor: '#dc3545',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '50%',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </fieldset>

                            {/* Basic Information - Same as Add Form */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Basic Information</legend>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Center Name *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={centerForm.name}
                                            onChange={handleCenterChange}
                                            required
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>City ID</label>
                                        <input
                                            type="number"
                                            name="city_id"
                                            value={centerForm.city_id}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 1"
                                        />
                                    </div>
                                </div>

                                <div style={{ marginTop: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Description</label>
                                    <textarea
                                        name="description"
                                        value={centerForm.description}
                                        onChange={handleCenterChange}
                                        rows="3"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                        placeholder="Describe the coaching center..."
                                    />
                                </div>
                            </fieldset>

                            {/* Contact Information - Same as Add Form */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Contact Information</legend>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Contact Number</label>
                                        <input
                                            type="tel"
                                            name="contact_number"
                                            value={centerForm.contact_number}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 9876543210"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={centerForm.email}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="contact@center.com"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Website</label>
                                        <input
                                            type="url"
                                            name="website"
                                            value={centerForm.website}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="https://center.com"
                                        />
                                    </div>
                                </div>
                            </fieldset>

                            {/* Details - Same as Add Form */}
                            <fieldset style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '20px', borderRadius: '4px' }}>
                                <legend style={{ fontWeight: 'bold', color: '#007bff' }}>Details</legend>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Established Year</label>
                                        <input
                                            type="number"
                                            name="established_year"
                                            value={centerForm.established_year}
                                            onChange={handleCenterChange}
                                            min="1900"
                                            max={new Date().getFullYear()}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 2000"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Overall Rating (0-5)</label>
                                        <input
                                            type="number"
                                            name="overall_rating"
                                            value={centerForm.overall_rating}
                                            onChange={handleCenterChange}
                                            min="0"
                                            max="5"
                                            step="0.1"
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 4.5"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rank</label>
                                        <input
                                            type="number"
                                            name="rank"
                                            value={centerForm.rank}
                                            onChange={handleCenterChange}
                                            min="1"
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 1"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Created By (User ID)</label>
                                        <input
                                            type="number"
                                            name="created_by"
                                            value={centerForm.created_by}
                                            onChange={handleCenterChange}
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 1"
                                        />
                                    </div>
                                </div>

                                <div style={{ marginTop: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Address</label>
                                    <textarea
                                        name="address"
                                        value={centerForm.address}
                                        onChange={handleCenterChange}
                                        rows="2"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                        placeholder="Complete address..."
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Latitude</label>
                                        <input
                                            type="number"
                                            name="latitude"
                                            value={centerForm.latitude}
                                            onChange={handleCenterChange}
                                            step="any"
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 28.6139"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Longitude</label>
                                        <input
                                            type="number"
                                            name="longitude"
                                            value={centerForm.longitude}
                                            onChange={handleCenterChange}
                                            step="any"
                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                            placeholder="e.g., 77.2090"
                                        />
                                    </div>
                                </div>

                                <div style={{ marginTop: '15px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>
                                        <input
                                            type="checkbox"
                                            name="verified"
                                            checked={centerForm.verified}
                                            onChange={handleCenterChange}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Verified Center
                                    </label>
                                </div>
                            </fieldset>

                            {/* Submit Buttons */}
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                                <button
                                    type="button"
                                    onClick={closeEditForm}
                                    style={{
                                        padding: '10px 20px',
                                        backgroundColor: '#6c757d',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    style={{
                                        padding: '10px 20px',
                                        backgroundColor: loading ? '#6c757d' : '#007bff',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: loading ? 'not-allowed' : 'pointer',
                                        fontSize: '16px',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    {loading ? 'Updating...' : 'Update Center'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CoachingCenterAdmin;