import React, { useState, useEffect, useCallback } from 'react';
import { getAllPets, addPet, updatePet, deletePet } from '../../api/adminAPI';
import PetForm from '../../components/admin/PetForm';
import ConfirmModal from '../../components/admin/ConfirmModal';
import { FiEdit, FiTrash2, FiPlus, FiRefreshCw, FiMapPin, FiClock, FiStar, FiHeart } from 'react-icons/fi';
import { FaPaw, FaDog, FaCat, FaDove, FaHorse } from 'react-icons/fa';
import { toast } from 'react-toastify';

const ActivePets = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, pet: null });
  const [selectedPet, setSelectedPet] = useState(null);
  const [filters, setFilters] = useState({ status: '', type: '', search: '' });
  const [error, setError] = useState(null);

  const fetchPets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllPets(filters);
      
      let petsList = [];
      if (Array.isArray(data)) {
        petsList = data;
      } else if (data?.pets) {
        petsList = data.pets;
      } else if (data?.data) {
        petsList = data.data;
      }
      
      setPets(petsList);
    } catch (err) {
      console.error('Error fetching pets:', err);
      setError('Failed to load pets. Please try again.');
      toast.error('Failed to load pets');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  const handleSubmit = async (formData) => {
    try {
      if (editingPet) {
        const petId = editingPet.id || editingPet._id;
        if (!petId) throw new Error('Invalid pet ID');
        
        await updatePet(petId, formData);
        toast.success('Pet updated successfully');
      } else {
        await addPet(formData);
        toast.success('Pet added successfully');
      }
      
      setShowForm(false);
      setEditingPet(null);
      fetchPets();
    } catch (error) {
      console.error('Error saving pet:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Error saving pet';
      toast.error(errorMsg);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.pet) return;
    
    try {
      // Try multiple possible ID fields that might be used
      const petId = deleteModal.pet.id || deleteModal.pet._id || deleteModal.pet.petId || deleteModal.pet.pet_id;
      
      if (!petId) {
        console.error('Invalid pet object:', deleteModal.pet);
        throw new Error('Invalid pet ID: Could not find ID in pet object. Available fields: ' + Object.keys(deleteModal.pet).join(', '));
      }
      
      await deletePet(petId);
      toast.success('Pet deleted successfully');
      setDeleteModal({ open: false, pet: null });
      fetchPets();
    } catch (error) {
      console.error('Error deleting pet:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error deleting pet';
      toast.error(errorMessage);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'available': return 'bg-green-500 text-white';
      case 'adopted': return 'bg-blue-500 text-white';
      case 'pending': return 'bg-amber-500 text-white';
      case 'reserved': return 'bg-purple-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getPetIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'dog': return <FaDog className="w-5 h-5" />;
      case 'cat': return <FaCat className="w-5 h-5" />;
      case 'bird': return <FaDove className="w-5 h-5" />;
      case 'horse': return <FaHorse className="w-5 h-5" />;
      default: return <FaPaw className="w-5 h-5" />;
    }
  };

  if (loading && !pets.length) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#1A8D84] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Our Furry Friends</h1>
        <p className="text-lg text-gray-600">Find your perfect companion for life's adventures</p>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative w-full md:w-1/3">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search by name, breed, or location..."
              className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-[#1A8D84] focus:border-transparent transition-all duration-200"
              value={filters.search || ''}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="w-full md:w-auto px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-[#1A8D84] focus:border-transparent transition-colors"
          >
            <option value="">All Statuses</option>
            <option value="available">Available</option>
            <option value="adopted">Adopted</option>
            <option value="pending">Pending</option>
            <option value="reserved">Reserved</option>
          </select>
          
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="w-full md:w-auto px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-[#1A8D84] focus:border-transparent transition-colors"
          >
            <option value="">All Pets</option>
            <option value="dog">Dogs</option>
            <option value="cat">Cats</option>
            <option value="bird">Birds</option>
            <option value="rabbit">Rabbits</option>
            <option value="other">Other</option>
          </select>
          
          <button
            onClick={() => {
              setEditingPet(null);
              setShowForm(true);
            }}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#1A8D84] to-[#0E5E57] hover:from-[#15766E] hover:to-[#0C4A44] text-white px-6 py-3 rounded-xl font-medium transition-all transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl"
          >
            <FiPlus className="text-lg" /> Add New Pet
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Pet Cards Grid */}
      {pets.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
            <FaPaw className="w-full h-full" />
          </div>
          <h3 className="text-xl font-medium text-gray-900">No pets found</h3>
          <p className="mt-2 text-gray-500">
            {filters.status || filters.type || filters.search
              ? 'No pets match your search criteria. Try adjusting your filters.'
              : 'There are currently no pets available. Check back soon!'}
          </p>
          <div className="mt-6">
            <button
              onClick={() => {
                setEditingPet(null);
                setShowForm(true);
              }}
              className="inline-flex items-center px-6 py-2 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-gradient-to-r from-[#1A8D84] to-[#0E5E57] hover:from-[#15766E] hover:to-[#0C4A44] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1A8D84] transition-all transform hover:-translate-y-0.5"
            >
              <FiPlus className="-ml-1 mr-2 h-5 w-5" />
              Add Your First Pet
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pets.map((pet) => {
            const uniqueKey = pet.id || pet._id;
            const petImage = pet.image || pet.image_url || 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=800&q=80';
            
            return (
              <div 
                key={uniqueKey} 
                className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100"
              >
                {/* Image with gradient overlay */}
                <div 
                  className="relative h-60 overflow-hidden cursor-pointer"
                  onClick={() => setSelectedPet(pet)}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                  <img
                    src={petImage}
                    alt={pet.name || 'Pet image'}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  
                  {/* Status and Badges */}
                  <div className="absolute top-3 right-3 z-20 flex flex-col items-end space-y-2">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(pet.status)} shadow-md`}>
                      {pet.status || 'Unknown'}
                    </span>
                    {pet.isVaccinated && (
                      <span className="flex items-center px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full shadow-md">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Vaccinated
                      </span>
                    )}
                  </div>
                  
                  {/* Quick Actions */}
                  <div className="absolute bottom-3 left-0 right-0 z-20 flex justify-center space-x-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingPet(pet);
                        setShowForm(true);
                      }}
                      className="p-2 bg-white/90 text-gray-700 rounded-full hover:bg-white transition-all duration-200 transform hover:scale-110 shadow-lg"
                      title="Edit pet"
                    >
                      <FiEdit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteModal({ open: true, pet });
                      }}
                      className="p-2 bg-white/90 text-red-500 rounded-full hover:bg-white transition-all duration-200 transform hover:scale-110 shadow-lg"
                      title="Delete pet"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Pet Details */}
                <div className="p-5 relative z-10 -mt-8">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold text-gray-900 mb-1 truncate">
                        {pet.name || 'Unnamed Pet'}
                      </h3>
                      <div className="flex flex-wrap items-center text-sm text-gray-600 mb-3">
                        <span className="inline-flex items-center mr-3">
                          <FiStar className="w-4 h-4 mr-1 text-amber-400" />
                          {pet.rating || 'New'}
                        </span>
                        <span className="inline-flex items-center">
                          <FiClock className="w-4 h-4 mr-1 text-blue-500" />
                          {pet.age || 'N/A'} old
                        </span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600 mb-3">
                        <span className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-xs font-medium mr-2">
                          {getPetIcon(pet.type)}
                          <span className="ml-1 capitalize">{pet.type || pet.species || 'Pet'}</span>
                        </span>
                        {pet.breed && (
                          <span className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-xs font-medium">
                            <span className="capitalize">{pet.breed}</span>
                          </span>
                        )}
                      </div>
                      
                      {pet.location && (
                        <div className="flex items-center text-sm text-gray-600 mb-3">
                          <FiMapPin className="w-4 h-4 mr-1 text-gray-500 flex-shrink-0" />
                          <span className="truncate">{pet.location}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="ml-3 flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 flex items-center justify-center text-white font-bold">
                        {pet.gender === 'male' ? '♂' : pet.gender === 'female' ? '♀' : '?'}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {pet.description && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {pet.description}
                      </p>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      Added {new Date(pet.createdAt || new Date()).toLocaleDateString()}
                    </span>
                    <button 
                      className="text-sm font-medium text-[#1A8D84] hover:text-[#0E5E57] transition-colors flex items-center"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPet(pet);
                      }}
                    >
                      View Details
                      <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pet Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white p-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">
                {editingPet ? 'Edit Pet Details' : 'Add New Pet'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingPet(null);
                }}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <PetForm
                pet={editingPet}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditingPet(null);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Pet Details Modal */}
      {selectedPet && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white p-4 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedPet.name || 'Pet Details'}
              </h2>
              <button
                onClick={() => setSelectedPet(null)}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 p-6">
              {/* Image Section */}
              <div className="relative h-80 md:h-full rounded-xl overflow-hidden bg-gray-100">
                <img
                  src={selectedPet.image || selectedPet.image_url || 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=800&q=80'}
                  alt={selectedPet.name || 'Pet image'}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=800&q=80';
                  }}
                />
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-white">{selectedPet.name || 'Unnamed Pet'}</h3>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(selectedPet.status)}`}>
                      {selectedPet.status || 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details Section */}
              <div>
                {/* Basic Info */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Basic Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Type</p>
                      <p className="font-medium capitalize">{selectedPet.type || selectedPet.species || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Breed</p>
                      <p className="font-medium">{selectedPet.breed || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Age</p>
                      <p className="font-medium">{selectedPet.age || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Gender</p>
                      <p className="font-medium capitalize">{selectedPet.gender || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Size</p>
                      <p className="font-medium capitalize">{selectedPet.size || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Vaccinated</p>
                      <p className="font-medium">{selectedPet.isVaccinated ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                </div>

                {/* Location */}
                {selectedPet.location && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Location</h3>
                    <div className="flex items-start">
                      <FiMapPin className="w-5 h-5 text-gray-500 mt-0.5 mr-2 flex-shrink-0" />
                      <p className="text-gray-700">{selectedPet.location}</p>
                    </div>
                  </div>
                )}

                {/* Description */}
                {selectedPet.description && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">About</h3>
                    <p className="text-gray-700 whitespace-pre-line">{selectedPet.description}</p>
                  </div>
                )}

                {/* Additional Info */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Added On</p>
                      <p className="font-medium">
                        {new Date(selectedPet.createdAt || new Date()).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Last Updated</p>
                      <p className="font-medium">
                        {new Date(selectedPet.updatedAt || new Date()).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setEditingPet(selectedPet);
                  setShowForm(true);
                  setSelectedPet(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1A8D84]"
              >
                Edit Details
              </button>
              <button
                onClick={() => {
                  setDeleteModal({ open: true, pet: selectedPet });
                  setSelectedPet(null);
                }}
                className="px-4 py-2 border border-transparent rounded-lg shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Delete Pet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, pet: null })}
        onConfirm={handleDelete}
        title="Delete Pet"
        message={`Are you sure you want to delete ${deleteModal.pet?.name || 'this pet'}? This action cannot be undone.`}
        confirmText="Delete"
        confirmColor="red"
      />
    </div>
  );
};

export default ActivePets;