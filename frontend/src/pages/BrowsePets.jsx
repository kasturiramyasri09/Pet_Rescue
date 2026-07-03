import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosConfig';
import { Email, Phone, Person, LocationOn, Pets, Cake, Scale, CalendarToday, Info, PhoneAndroid, EmailOutlined } from '@mui/icons-material';
import FoundPetModal from '../components/FoundPetModal';
import MyPetModal from '../components/MyPetModal';
import ClaimRequestModal from '../components/ClaimRequestModal';

const BrowsePets = () => {
  const [pets, setPets] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ 
    search: '',
    petType: 'all', // 'all', 'dog', 'cat', 'bird', 'other'
    status: 'all',  // 'all', 'lost', 'found', 'adoption'
    reportType: 'all' // 'all', 'lost', 'found', 'adoption'
  });
  const [selectedPet, setSelectedPet] = useState(null);
  const [foundPetModal, setFoundPetModal] = useState({
    open: false,
    petId: null,
    location: '',
    message: ''
  });
  const [myPetModal, setMyPetModal] = useState({
    open: false,
    petId: null,
    proof: ''
  });
  
  // State for form submission status
  const [isSubmittingFound, setIsSubmittingFound] = useState(false);
  const [submitStatusFound, setSubmitStatusFound] = useState(null);
  const [isSubmittingClaim, setIsSubmittingClaim] = useState(false);
  const [submitStatusClaim, setSubmitStatusClaim] = useState(null);
  const { isAuthenticated, user } = useAuth();
  
  // State for claim request modal
  const [claimModal, setClaimModal] = useState({
    open: false,
    reportId: null,
    claimType: '',
    reportType: ''
  });
  
  const navigate = useNavigate();

  // Fetch both approved pets and reports
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Only fetch available and approved pets
        const [petsResponse, reportsResponse] = await Promise.all([
          axiosInstance.get('/pets?status=Available&is_approved=1'),
          axiosInstance.get('/reports/approved').catch((error) => {
            console.error('Error fetching approved reports:', error);
            return { data: [] };
          })
        ]);

        // Process pets - only take unique pets by ID
        const allPetsData = Array.isArray(petsResponse.data?.data) ? petsResponse.data.data : [];
        const uniquePets = [];
        const petIds = new Set();
        
        allPetsData.forEach(pet => {
          const petId = pet.pet_id || pet.id;
          if (petId && !petIds.has(petId)) {
            petIds.add(petId);
            uniquePets.push(pet);
          }
        });

        // Map pets to the required format
        const allPets = uniquePets.map(pet => {
          // Extract reporter information for pets (if available)
          const reporterName = pet.reported_by_name || pet.reporter_name || pet.user_name || 'Shelter';
          const reporterEmail = pet.reported_by_email || pet.reporter_email || pet.user_email || '';
          const reporterPhone = pet.reported_by_phone || pet.reporter_phone || pet.user_phone || '';
          
          return {
            id: `pet-${pet.pet_id || pet.id}`,
            petId: pet.pet_id || pet.id,
            name: pet.name || 'Unnamed Pet',
            species: pet.species || 'Unknown',
            breed: pet.breed || 'Mixed',
            age: pet.age || 'Unknown',
            gender: pet.gender || 'Unknown',
            color: pet.color || 'Various',
            image_url: (() => {
              const imgUrl = pet.image_url || pet.image;
              if (!imgUrl) return 'https://placehold.co/600x400?text=No+Image+Available';
              if (imgUrl.startsWith('http')) {
                return imgUrl.replace('http://', 'https://');
              }
              return `https://${imgUrl.replace(/^\/\//, '')}`;
            })(),
            location: pet.location || 'Location not specified',
            status: pet.status || 'Available',
            description: pet.description || 'No description available',
            isApproved: pet.is_approved === 1 || pet.approvalStatus === 'Approved',
            isActive: pet.status === 'Active',
            type: 'pet',
            postedDate: pet.created_at || new Date().toISOString(),
            contact_name: reporterName,
            contact_email: reporterEmail,
            contact_phone: reporterPhone
          };
        });

        // Process reports
        console.log('Raw reports response:', reportsResponse);
        const reportsData = reportsResponse.data?.data || reportsResponse.data || [];
        const approvedReports = Array.isArray(reportsData) ? reportsData : [reportsData].filter(Boolean);
        
        // Process reports with reporter information
        const processReport = async (report) => {
          try {
            // Handle different report types and statuses
            const reportStatus = (report.status || '').toLowerCase();
            const isLostReport = (report.report_type || '').toLowerCase() === 'lost';
            
            // Extract reporter information
            let reporterName = report.reported_by_name || report.reporter_name || report.user_name;
            let reporterEmail = report.reported_by_email || report.reporter_email || report.user_email;
            let reporterPhone = report.reported_by_phone || report.reporter_phone || report.user_phone;
            
            // If reporter info is not in direct fields, try user object
            if ((!reporterName || !reporterEmail) && report.user_id) {
              try {
                const userResponse = await axiosInstance.get(`/users/${report.user_id}`);
                const userData = userResponse.data.data || userResponse.data;
                console.log('Fetched user data:', userData);
                
                reporterName = reporterName || userData.name || userData.username || userData.email?.split('@')[0] || 'Anonymous';
                reporterEmail = reporterEmail || userData.email || '';
                reporterPhone = reporterPhone || userData.phone || userData.contact_number || '';
              } catch (error) {
                console.error('Error fetching user data:', error);
              }
            }
            
            // Set defaults if still not found
            reporterName = reporterName || 'Anonymous';
            
            return {
              id: `report-${report.report_id}`,
              petId: report.pet_id,
              reportId: report.report_id,
              name: report.pet_name || 'Unnamed Pet',
              species: report.species || report.pet_type || 'Unknown',
              breed: report.breed || 'Unknown',
              age: report.age || 'Unknown',
              gender: report.gender || 'Unknown',
              color: report.color || 'Various',
              contact_name: reporterName,
              contact_email: reporterEmail || '',
              contact_phone: reporterPhone || '',
              image_url: (() => {
                const imgUrl = report.image_url || report.image_path || report.photo_url;
                if (!imgUrl) return 'https://placehold.co/600x400?text=No+Image+Available';
                if (imgUrl.startsWith('http')) {
                  return imgUrl.replace('http://', 'https://');
                }
                if (imgUrl.startsWith('/')) {
                  return `${window.location.origin}${imgUrl}`;
                }
                return `https://${imgUrl.replace(/^\/\//, '')}`;
              })(),
              location: report.location || report.last_seen_location || 'Location not specified',
              status: isLostReport ? 'Lost' : 'Found',
              description: report.description || report.details || 'No description available',
              type: 'report',
              reportType: (report.report_type || 'lost').toLowerCase(),
              postedDate: report.created_at || report.reported_date || report.date_reported || new Date().toISOString(),
              lastSeen: report.last_seen || report.last_seen_date || 'Unknown',
              reward: report.reward || 'Not specified',
              additionalInfo: report.additional_info || report.notes || 'No additional information',
              isApproved: reportStatus === 'approved' || report.is_approved === 1,
              isActive: reportStatus === 'active' || report.is_active === 1
            };
          } catch (error) {
            console.error('Error processing report:', error, report);
            return null;
          }
        };
        
        // Process all reports in parallel
        const reportPromises = approvedReports.map(report => processReport(report));
        const processedReports = await Promise.all(reportPromises);
        const validReports = processedReports.filter(report => report !== null);

        console.log('Processed pets:', allPets);
        console.log('Processed reports:', validReports);
        setPets(allPets);
        setReports(validReports);
      } catch (error) {
        console.error('Error in fetchData:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Combine pets and reports for display, ensuring no duplicate keys
  console.log('Combining items - pets:', pets.length, 'reports:', reports.length);
  
  // Log any duplicate IDs for debugging
  const allIds = [...pets, ...reports].map(item => item.id);
  const duplicateIds = allIds.filter((id, index) => allIds.indexOf(id) !== index);
  if (duplicateIds.length > 0) {
    console.warn('Duplicate IDs found:', duplicateIds);
  }
  
  const allItems = [...pets, ...reports];
  console.log('All items to display:', allItems);

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      search: '',
      petType: 'all',
      status: 'all',
      reportType: 'all'
    });
  };

  // Filter items based on search and filters
  const filteredItems = allItems.filter(item => {
    // Skip if item is a pet and not available or not approved
    if (item.type === 'pet' && (item.status !== 'Available' || !item.isApproved)) {
      return false;
    }
    
    const searchTerm = filters.search.toLowerCase();
    
    // Handle search term matching
    const matchesSearch = searchTerm === '' || 
      (item.name && item.name.toLowerCase().includes(searchTerm)) ||
      (item.breed && item.breed.toLowerCase().includes(searchTerm)) ||
      (item.description && item.description.toLowerCase().includes(searchTerm));
    
    // Handle pet type filtering
    const matchesType = (() => {
      if (filters.petType === 'all') return true;
      if (filters.petType === 'dog') return item.species?.toLowerCase() === 'dog';
      if (filters.petType === 'cat') return item.species?.toLowerCase() === 'cat';
      if (filters.petType === 'bird') return item.species?.toLowerCase() === 'bird';
      if (filters.petType === 'other') return item.species && !['dog', 'cat', 'bird'].includes(item.species.toLowerCase());
      return true;
    })();
    
    // Handle pet category filtering (All, Lost, Found, Adoption)
    const matchesCategory = (() => {
      if (filters.reportType === 'all') return true;
      if (filters.reportType === 'lost') return item.reportType?.toLowerCase() === 'lost';
      if (filters.reportType === 'found') return item.reportType?.toLowerCase() === 'found';
      if (filters.reportType === 'adoption') return item.type === 'pet' && item.status === 'Available';
      return true;
    })();
    
    return matchesSearch && matchesType && matchesCategory;
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openPetDetails = (item) => {
    console.log('=== SELECTED PET DETAILS ===');
    console.log('Complete item object:', item);
    console.log('Available properties:', Object.keys(item));
    
    // If it's a report, try to find the matching report with full details
    if (item.type === 'report') {
      const matchingReport = reports?.find(r => 
        `report-${r.report_id}` === item.id || 
        r.id === item.id ||
        `report-${r.id}` === item.id
      );
      
      if (matchingReport) {
        console.log('Found matching report with details:', matchingReport);
        
        // Extract reporter information from the most likely source
        const reporterInfo = {
          name: matchingReport.reported_by_name || 
               matchingReport.contact_name || 
               matchingReport.reporter_name || 
               matchingReport.user?.name || 
               'Anonymous',
          email: matchingReport.reported_by_email || 
                matchingReport.contact_email || 
                matchingReport.reporter_email || 
                matchingReport.user?.email || 
                '',
          phone: matchingReport.reported_by_phone || 
                matchingReport.contact_phone || 
                matchingReport.reporter_phone || 
                matchingReport.user?.phone || 
                ''
        };
        
        // Merge the found report details with the item
        setSelectedPet({
          ...item,
          ...matchingReport,
          // Standardize the contact property names
          contact_name: reporterInfo.name,
          contact_email: reporterInfo.email,
          contact_phone: reporterInfo.phone,
          // Also keep the original property names for backward compatibility
          reported_by_name: reporterInfo.name,
          reported_by_email: reporterInfo.email,
          reported_by_phone: reporterInfo.phone,
          // Ensure we have a posted date
          postedDate: item.postedDate || matchingReport.createdAt || new Date().toISOString()
        });
        document.body.style.overflow = 'hidden';
        return;
      }
    }
    
    // For pets or if no matching report found, ensure we have the required fields
    const petWithDefaults = {
      ...item,
      contact_name: item.contact_name || item.user?.name || 'Anonymous',
      contact_email: item.contact_email || item.user?.email || '',
      contact_phone: item.contact_phone || item.user?.phone || '',
      postedDate: item.postedDate || item.createdAt || new Date().toISOString()
    };
    
    setSelectedPet(petWithDefaults);
    document.body.style.overflow = 'hidden';
  };

  const closeDetails = () => {
    setSelectedPet(null);
    document.body.style.overflow = 'auto';
  };

  const openFoundPetModal = (id) => {
    // Check if it's a pet ID (starts with 'pet-') or a report ID (starts with 'report-')
    const isPetId = id.startsWith('pet-');
    const isReportId = id.startsWith('report-');
    
    // Extract the numeric ID
    const cleanId = id.replace(/^(pet-|report-)/, '');
    
    setFoundPetModal({
      open: true,
      id: cleanId,
      isPet: isPetId,
      isReport: isReportId,
      location: '',
      message: ''
    });
  };

  const closeFoundPetModal = () => {
    setFoundPetModal({
      open: false,
      petId: null,
      location: '',
      message: ''
    });
    document.body.style.overflow = 'auto';
  };

  const handleFoundPetSubmit = async (formData) => {
    setIsSubmittingFound(true);
    setSubmitStatusFound(null);
    
    try {
      if (formData.isReport) {
        // If it's a report, submit a found report for an existing lost pet
        const response = await axiosInstance.post(
          `/lost-found/${formData.id}/found`,
          {
            notes: `Location: ${formData.location}\n\nAdditional Information: ${formData.message}`
          }
        );
      } else if (formData.isPet) {
        // If it's a pet, create a new found pet report
        const pet = pets.find(p => p.id === `pet-${formData.id}`);
        if (!pet) {
          throw new Error('Pet not found');
        }
        
        // Create a found pet report
        const response = await axiosInstance.post('/lost-found/found', {
          species: pet.species,
          breed: pet.breed,
          color: pet.color,
          age: pet.age,
          gender: pet.gender,
          description: pet.description,
          found_date: new Date().toISOString(),
          location: formData.location,
          contact_phone: pet.contact_phone || '',
          contact_email: pet.contact_email || '',
          notes: `Additional Information: ${formData.message}`
        });
      } else {
        throw new Error('Invalid ID type');
      }
      
      setSubmitStatusFound('success');
    } catch (error) {
      console.error('Error submitting found pet report:', error);
      setSubmitStatusFound('error');
    } finally {
      setIsSubmittingFound(false);
    }
  };

  // My Pet Modal Handlers
  const openMyPetModal = (petId) => {
    setMyPetModal({
      open: true,
      petId,
      proof: ''
    });
    document.body.style.overflow = 'hidden';
  };

  const closeMyPetModal = () => {
    setMyPetModal({
      open: false,
      petId: null,
      proof: ''
    });
    document.body.style.overflow = 'auto';
  };

  // Open claim request modal
  const openClaimModal = (reportId, reportType) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    // Determine claim type based on report type
    const claimType = reportType === 'lost' ? 'FOUND' : 'LOST';
    
    setClaimModal({
      open: true,
      reportId,
      claimType,
      reportType
    });
    document.body.style.overflow = 'hidden';
  };

  // Close claim request modal
  const closeClaimModal = () => {
    setClaimModal({
      open: false,
      reportId: null,
      claimType: '',
      reportType: ''
    });
    document.body.style.overflow = 'auto';
  };

  const handleMyPetSubmit = async (formData) => {
    setIsSubmittingClaim(true);
    setSubmitStatusClaim(null);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('proof', formData.proof);
      
      const response = await axiosInstance.post(
        `/lost-found/${formData.petId}/claim`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      setSubmitStatusClaim('success');
    } catch (error) {
      console.error('Error submitting pet claim:', error);
      setSubmitStatusClaim('error');
    } finally {
      setIsSubmittingClaim(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF] flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="bg-white rounded-3xl shadow-2xl p-8 text-center">
            <h1 className="text-4xl font-bold text-[#0C2B2C] mb-6">Adoption Portal</h1>
            <p className="text-lg text-[#4A5562] mb-8">
              Please login or register to browse and adopt pets. Our platform connects you with rescued animals in need of loving homes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/login')}
                className="rounded-2xl bg-[#1A8D84] px-6 py-3 font-semibold text-white shadow-lg hover:-translate-y-0.5 transition"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/register')}
                className="rounded-2xl border border-[#1A8D84] px-6 py-3 font-semibold text-[#1A8D84] hover:bg-[#F5FBF9] transition"
              >
                Register
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1A8D84]"></div>
      </div>
    );
  }

  // Sort items by posted date (newest first)
  const sortedItems = [...filteredItems].sort((a, b) => 
    new Date(b.postedDate) - new Date(a.postedDate)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF] pb-16">
      {/* Header Section */}
      <section className="mx-auto mt-10 max-w-4xl rounded-[32px] bg-[#081E1B] px-6 py-10 text-white shadow-[0_30px_80px_rgba(8,30,27,0.45)]">
        <p className="text-xs uppercase tracking-[0.4em] text-white/70">Pet Gallery</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Find a pet that needs you</h1>
        <p className="mt-3 max-w-3xl text-white/85">
          Browse through our verified pets and find your perfect match or help reunite lost pets with their families.
        </p>
        
        {/* Search and Filter */}
        <div className="mt-8">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="relative flex-1 min-w-[200px]">
              <input
                type="text"
                name="search"
                placeholder="Search by name or breed..."
                className="w-full rounded-full border border-[#E6ECEB] bg-white py-3 pl-5 pr-12 text-sm text-[#0C2B2C] placeholder-[#7B8A92] focus:border-[#1A8D84] focus:outline-none focus:ring-2 focus:ring-[#1A8D84]/20"
                value={filters.search}
                onChange={handleFilterChange}
              />
              <svg
                className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7B8A92]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <select
                name="reportType"
                className="rounded-full border border-[#E6ECEB] bg-white py-3 pl-5 pr-10 text-sm text-[#0C2B2C] focus:border-[#1A8D84] focus:outline-none focus:ring-2 focus:ring-[#1A8D84]/20 flex-1 min-w-[180px]"
                value={filters.reportType}
                onChange={handleFilterChange}
              >
                <option value="all">All Pets</option>
                <option value="lost">Lost Pets</option>
                <option value="found">Found Pets</option>
                <option value="adoption">Adoption Pets</option>
              </select>
              
              <select
                name="petType"
                className="rounded-full border border-[#E6ECEB] bg-white py-3 pl-5 pr-10 text-sm text-[#0C2B2C] focus:border-[#1A8D84] focus:outline-none focus:ring-2 focus:ring-[#1A8D84]/20 flex-1 min-w-[180px]"
                value={filters.petType}
                onChange={handleFilterChange}
              >
                <option value="all">All Pet Types</option>
                <option value="dog">Dogs</option>
                <option value="cat">Cats</option>
                <option value="bird">Birds</option>
                <option value="other">Other Animals</option>
              </select>
              
              <button
                onClick={clearFilters}
                className="rounded-full border border-[#1A8D84] bg-white px-4 py-2 text-sm font-medium text-[#1A8D84] hover:bg-[#F5FBF9] transition-colors flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Clear Filters
              </button>
            </div>
          </div>
          
          {/* Active Filters */}
          {(filters.petType !== 'all' || filters.reportType !== 'all' || filters.search) && (
            <div className="flex flex-wrap gap-2 mb-4">
              {filters.reportType !== 'all' && (
                <span className="inline-flex items-center rounded-full bg-[#E6F3F2] px-3 py-1 text-xs font-medium text-[#0C2B2C]">
                  {filters.reportType === 'lost' ? 'Lost Pets' : 
                   filters.reportType === 'found' ? 'Found Pets' : 'Adoption Pets'}
                  <button 
                    onClick={() => setFilters(prev => ({ ...prev, reportType: 'all' }))}
                    className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1A8D84] text-white hover:bg-[#0f5e57]"
                  >
                    ×
                  </button>
                </span>
              )}
              
              {filters.petType !== 'all' && (
                <span className="inline-flex items-center rounded-full bg-[#E6F3F2] px-3 py-1 text-xs font-medium text-[#0C2B2C]">
                  {filters.petType === 'dog' ? 'Dogs' : 
                   filters.petType === 'cat' ? 'Cats' : 
                   filters.petType === 'bird' ? 'Birds' : 'Other Animals'}
                  <button 
                    onClick={() => setFilters(prev => ({ ...prev, petType: 'all' }))}
                    className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1A8D84] text-white hover:bg-[#0f5e57]"
                  >
                    ×
                  </button>
                </span>
              )}
              
              {filters.search && (
                <span className="inline-flex items-center rounded-full bg-[#E6F3F2] px-3 py-1 text-xs font-medium text-[#0C2B2C]">
                  Search: {filters.search}
                  <button 
                    onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
                    className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1A8D84] text-white hover:bg-[#0f5e57]"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Pets Grid */}
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        {sortedItems.length === 0 ? (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-16 w-16 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-4 text-xl font-medium text-gray-900">
              No pets found
            </h3>
            <p className="mt-2 text-gray-500 max-w-md mx-auto">
              {filters.search || filters.petType !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'There are currently no pets available. Please check back later.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedItems.map((item) => (
              <div
                key={item.id}
                className={`bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 relative ${
                  item.type === 'report' ? 'border-l-4 border-blue-500' : ''
                }`}
              >
                {item.type === 'report' && (
                  <div className="absolute top-2 right-2 bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                    {item.reportType === 'lost' ? 'Lost' : 'Found'}
                  </div>
                )}
                <div className="relative aspect-square overflow-hidden">
                  <img 
                    src={item.image_url || 'https://placehold.co/600x600?text=No+Image'} 
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://placehold.co/600x600?text=No+Image';
                    }}
                  />
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {item.species}
                      {item.isApproved ? ' ✓ Approved' : ' Pending'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{item.breed}</p>
                  <p className="mt-2 text-sm text-gray-500">
                    <span className="font-medium">Location:</span> {item.location}
                  </p>
                  
                  
                  <div className="mt-3 flex justify-between items-center">
                    <span className="text-sm text-gray-500">{item.age} • {item.gender}</span>
                    <button
                      onClick={() => openPetDetails(item)}
                      className="text-sm font-medium text-[#1A8D84] hover:text-[#0f5e57]"
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pet Details Modal */}
      {selectedPet && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={closeDetails}></div>
            <span className="hidden sm:inline-block sm:h-screen sm:align-middle" aria-hidden="true">&#8203;</span>
            <div className="inline-block transform overflow-hidden rounded-2xl bg-white text-left align-bottom shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl sm:align-middle">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <div className="flex justify-between items-start">
                      <h3 className="text-2xl font-bold text-gray-900">
                        {selectedPet.name}'s {selectedPet.type === 'report' ? 'Report' : 'Details'}
                      </h3>
                      <button
                        type="button"
                        className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none"
                        onClick={closeDetails}
                      >
                        <span className="sr-only">Close</span>
                        <svg className="h-6 w-6" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    
                    {selectedPet.type === 'report' && (
                      <div className="mt-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          selectedPet.status === 'Lost' 
                            ? 'bg-red-100 text-red-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {selectedPet.status} {selectedPet.type === 'report' ? 'Pet' : ''}
                        </span>
                      </div>
                    )}
                    
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="aspect-square rounded-xl overflow-hidden">
                        <img
                          src={selectedPet.image_url}
                          alt={selectedPet.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://placehold.co/600x600?text=No+Image';
                          }}
                        />
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">About</h4>
                          <p className="mt-1 text-gray-600">{selectedPet.description}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center space-x-2">
                            <Cake className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-sm font-medium text-gray-500">Age</p>
                              <p className="text-sm text-gray-900">{selectedPet.age || 'Not specified'}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Scale className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-sm font-medium text-gray-500">Breed</p>
                              <p className="text-sm text-gray-900">{selectedPet.breed || 'Mixed'}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Info className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-sm font-medium text-gray-500">Gender</p>
                              <p className="text-sm text-gray-900">{selectedPet.gender || 'Not specified'}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <CalendarToday className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-sm font-medium text-gray-500">Status</p>
                              <p className="text-sm text-gray-900">{selectedPet.status || 'Available'}</p>
                            </div>
                          </div>
                          <div className="col-span-2 flex items-start space-x-2">
                            <LocationOn className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-gray-500">
                                {selectedPet.type === 'report' && selectedPet.status === 'Lost' 
                                  ? 'Last Seen Location' 
                                  : 'Current Location'}
                              </p>
                              <p className="text-sm text-gray-900">{selectedPet.location || 'Not specified'}</p>
                            </div>
                          </div>
                          {selectedPet.type === 'report' && selectedPet.reportType && (
                            <div className="col-span-2">
                              <p className="text-sm font-medium text-gray-500">Report Type</p>
                              <p className="text-sm text-gray-900 capitalize">{selectedPet.reportType}</p>
                            </div>
                          )}
                        </div>
                        
                        {/* Posted Date */}
                        <div className="mt-6 pt-6 border-t border-gray-200">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                              <CalendarToday className="h-5 w-5 text-gray-500" />
                            </div>
                            <div className="ml-3">
                              <p className="text-sm font-medium text-gray-500">
                                {selectedPet.type === 'report' ? 'Reported on' : 'Posted on'}
                              </p>
                              <p className="text-sm text-gray-900">
                                {new Date(selectedPet.postedDate).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {/* Claim or Adoption Button */}
                        {selectedPet.type === 'report' && selectedPet.isApproved && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openClaimModal(
                                selectedPet.id, 
                                selectedPet.reportType,
                                selectedPet.type === 'report'
                              );
                            }}
                            className={`w-full rounded-2xl px-4 py-3 text-lg font-semibold text-white shadow-lg transition hover:-translate-y-0.5 ${
                              selectedPet.reportType === 'lost' 
                                ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30' 
                                : 'bg-green-600 hover:bg-green-700 shadow-green-500/30'
                            }`}
                          >
                            {selectedPet.reportType === 'lost' ? 'I Found This Pet' : 'This Is My Pet'}
                          </button>
                        )}
                        {selectedPet.type === 'pet' && (
                          <button
                            onClick={() => {
                              if (user.role === 'admin') {
                                console.log('Admin action for pet:', selectedPet.id);
                              } else {
                                console.log('Adopt me clicked for:', selectedPet.id);
                              }
                            }}
                            className="w-full rounded-2xl bg-[#1A8D84] px-4 py-3 text-lg font-semibold text-white shadow-lg shadow-[#1A8D84]/30 transition hover:-translate-y-0.5 hover:bg-[#0f5e57]"
                          >
                            {user.role === 'admin' ? 'Manage Pet' : 'Adopt Me'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Found Pet Modal */}
      {foundPetModal.open && (
        <FoundPetModal
          isOpen={foundPetModal.open}
          onClose={closeFoundPetModal}
          petId={foundPetModal.id}
          isPet={foundPetModal.isPet}
          isReport={foundPetModal.isReport}
        />
      )}
      
      {/* Claim Request Modal */}
      <ClaimRequestModal
        isOpen={claimModal.open}
        onClose={closeClaimModal}
        reportId={claimModal.reportId}
        claimType={claimModal.claimType}
        reportType={claimModal.reportType}
      />
      
      {/* My Pet Modal */}
      <MyPetModal
        isOpen={myPetModal.open}
        onClose={() => {
          closeMyPetModal();
          setSubmitStatusClaim(null);
        }}
        onSave={handleMyPetSubmit}
        petId={myPetModal.petId}
        isSubmitting={isSubmittingClaim}
        submitStatus={submitStatusClaim}
      />
    </div>
  );
};

export default BrowsePets;
