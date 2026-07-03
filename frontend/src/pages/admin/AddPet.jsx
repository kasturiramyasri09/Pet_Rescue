import React from 'react';
import { useNavigate } from 'react-router-dom';
import { addPet } from '../../api/adminAPI';
import PetForm from '../../components/admin/PetForm';

const AddPet = () => {
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    try {
      await addPet(formData);
      navigate('/admin-dashboard/pets');
    } catch (error) {
      console.error('Error adding pet:', error);
      alert(error.message || error.response?.data?.message || 'Error adding pet');
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-[#0C2B2C] mb-6">Add New Pet</h2>
      <div className="bg-white rounded-3xl shadow-lg p-6">
        <PetForm onSubmit={handleSubmit} onCancel={() => navigate('/admin-dashboard/pets')} />
      </div>
    </div>
  );
};

export default AddPet;



