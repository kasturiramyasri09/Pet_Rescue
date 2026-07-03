import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosConfig';
import { Card, CardContent, CardMedia, Typography, Grid, Container, TextField, Box, CircularProgress, Button, Avatar, Divider, Chip } from '@mui/material';
import { Email, Phone, Person, LocationOn, Pets } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const AvailablePets = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    species: '',
    breed: '',
    age: '',
    gender: ''
  });
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Fetch approved reports
  useEffect(() => {
    const fetchApprovedReports = async () => {
      try {
        setLoading(true);
        console.log('Fetching approved reports...');
        
        // Try the main endpoint first
        let response;
        try {
          response = await axiosInstance.get('/api/pets?status=Available&approvalStatus=Approved');
          console.log('Fetched pets:', response.data);
        } catch (error) {
          console.warn('Error with main endpoint, trying fallback...', error.message);
          // Try fallback endpoint
          response = await axiosInstance.get('/api/pets');
          console.log('Fetched pets (fallback):', response.data);
        }
        
        // Process the response data
        let petsData = [];
        if (Array.isArray(response.data)) {
          petsData = response.data;
        } else if (response.data && response.data.data) {
          petsData = response.data.data;
        } else if (response.data && response.data.pets) {
          petsData = response.data.pets;
        } else if (response.data) {
          petsData = [response.data];
        }
        
        // Map the data to the expected format
        const mappedPets = petsData.map((pet, index) => ({
          id: pet.id || pet.pet_id || `pet-${index}`,
          name: pet.name || pet.pet_name || 'Unnamed Pet',
          species: pet.species || 'Unknown',
          breed: pet.breed || 'Mixed',
          age: pet.age || 'Unknown',
          gender: pet.gender || 'Unknown',
          description: pet.description || 'No description available',
          image_url: pet.image_url || pet.image || 'https://via.placeholder.com/300x200?text=No+Image+Available',
          location: pet.location || 'Location not specified',
          status: pet.status || 'Available',
          contact_name: pet.contact_name || 'Contact not specified',
          contact_phone: pet.contact_phone || '',
          contact_email: pet.contact_email || ''
        }));
        
        console.log('Mapped pets:', mappedPets);
        setPets(mappedPets);
        
      } catch (error) {
        console.error('Error fetching pets:', {
          message: error.message,
          url: error.config?.url,
          status: error.response?.status,
          data: error.response?.data
        });
      } finally {
        setLoading(false);
      }
    };

    fetchApprovedReports();
  }, []);

  // Filter pets based on search and filters
  const filteredPets = pets.filter(pet => {
    const matchesSearch = 
      pet.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.breed?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilters = 
      (!filters.species || pet.species?.toLowerCase() === filters.species.toLowerCase()) &&
      (!filters.breed || pet.breed?.toLowerCase() === filters.breed.toLowerCase()) &&
      (!filters.age || pet.age?.toString() === filters.age) &&
      (!filters.gender || pet.gender?.toLowerCase() === filters.gender.toLowerCase());

    return matchesSearch && matchesFilters;
  });

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const handleAdoptClick = (petId) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/available-pets' } });
      return;
    }
    // Navigate to adoption form or show modal
    console.log('Adopt pet:', petId);
    // You can implement the adoption logic here
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          Pets Looking for Help
        </Typography>
        <Typography variant="subtitle1" color="textSecondary" paragraph>
          Browse through pets that have been reported as lost, found, or abandoned and need assistance.
        </Typography>
        
        {/* Search and Filter Section */}
        <Box mb={4}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search by name, breed, or description..."
                value={searchTerm}
                onChange={handleSearchChange}
                size="small"
              />
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField
                select
                fullWidth
                label="Species"
                variant="outlined"
                size="small"
                SelectProps={{ native: true }}
                value={filters.species}
                onChange={(e) => handleFilterChange('species', e.target.value)}
              >
                <option value="">All Species</option>
                {[...new Set(pets.map(pet => pet.species))].map((species) => (
                  <option key={species} value={species}>
                    {species || 'Unknown'}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField
                select
                fullWidth
                label="Breed"
                variant="outlined"
                size="small"
                SelectProps={{ native: true }}
                value={filters.breed}
                onChange={(e) => handleFilterChange('breed', e.target.value)}
              >
                <option value="">All Breeds</option>
                {[...new Set(pets.map(pet => pet.breed))].map((breed) => (
                  <option key={breed} value={breed}>
                    {breed || 'Mixed'}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField
                select
                fullWidth
                label="Gender"
                variant="outlined"
                size="small"
                SelectProps={{ native: true }}
                value={filters.gender}
                onChange={(e) => handleFilterChange('gender', e.target.value)}
              >
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </TextField>
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField
                select
                fullWidth
                label="Age"
                variant="outlined"
                size="small"
                SelectProps={{ native: true }}
                value={filters.age}
                onChange={(e) => handleFilterChange('age', e.target.value)}
              >
                <option value="">All Ages</option>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((age) => (
                  <option key={age} value={age}>
                    {age} {age === 1 ? 'year' : 'years'}
                  </option>
                ))}
                <option value="10+">10+ years</option>
              </TextField>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* Pets Grid */}
      {filteredPets.length > 0 ? (
        <Grid container spacing={3}>
          {filteredPets.map((pet) => (
            <Grid item key={pet.id || pet.pet_id} xs={12} sm={6} md={4} lg={3}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={pet.image_url || 'https://via.placeholder.com/300x200?text=No+Image+Available'}
                  alt={pet.name}
                  sx={{
                    objectFit: 'cover',
                    '&:hover': {
                      opacity: 0.9,
                      cursor: 'pointer',
                    },
                  }}
                  onClick={() => navigate(`/pet/${pet.id || pet.pet_id}`)}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Pets color="primary" sx={{ mr: 1 }} />
                    <Typography gutterBottom variant="h6" component="h2" sx={{ mb: 0 }}>
                      {pet.name || 'Unnamed Pet'}
                    </Typography>
                  </Box>
                  
                  <Box mb={2}>
                    <Chip 
                      label={pet.species || 'Unknown Species'} 
                      size="small" 
                      color="primary" 
                      variant="outlined"
                      sx={{ mr: 1, mb: 1 }}
                    />
                    <Chip 
                      label={pet.breed || 'Mixed Breed'} 
                      size="small" 
                      variant="outlined"
                      sx={{ mr: 1, mb: 1 }}
                    />
                    <Chip 
                      label={pet.age ? `${pet.age} years` : 'Age N/A'} 
                      size="small"
                      sx={{ mb: 1 }}
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {pet.description?.substring(0, 120)}{pet.description?.length > 120 ? '...' : ''}
                  </Typography>
                  
                  <Box mb={2}>
                    <Box display="flex" alignItems="center" mb={0.5}>
                      <LocationOn color="action" fontSize="small" sx={{ mr: 0.5 }} />
                      <Typography variant="caption" color="textSecondary">
                        {pet.location || 'Location not specified'}
                      </Typography>
                    </Box>
                    <Chip 
                      label={pet.gender || 'Gender not specified'} 
                      size="small" 
                      color="secondary"
                      variant="outlined"
                      sx={{ mt: 1 }}
                    />
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  {/* Reporter Information */}
                  <Box mt={2}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Reported by
                    </Typography>
                    <Box display="flex" alignItems="center" mb={1}>
                      <Avatar sx={{ width: 24, height: 24, mr: 1, bgcolor: 'primary.main' }}>
                        <Person fontSize="small" />
                      </Avatar>
                      <Typography variant="body2">
                        {pet.contact_name || 'Anonymous'}
                      </Typography>
                    </Box>
                    {pet.contact_email && (
                      <Box display="flex" alignItems="center" mb={0.5}>
                        <Email color="action" fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="caption" color="textSecondary">
                          {pet.contact_email}
                        </Typography>
                      </Box>
                    )}
                    {pet.contact_phone && (
                      <Box display="flex" alignItems="center" mb={1}>
                        <Phone color="action" fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="caption" color="textSecondary">
                          {pet.contact_phone}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                  
                  <Button 
                    fullWidth
                    variant="contained" 
                    color="primary"
                    size="small"
                    onClick={() => navigate(`/report/${pet.id}`)}
                    sx={{ mt: 2 }}
                  >
                    View Full Details
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box textAlign="center" py={6}>
          <Typography variant="h6" color="textSecondary">
            {searchTerm || Object.values(filters).some(Boolean) 
              ? 'No pets match your search criteria. Try adjusting your filters.'
              : 'No pets available for adoption at the moment. Please check back later.'}
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default AvailablePets;
