import React, { useState, useEffect } from 'react';

const PetForm = ({ pet = null, onSubmit, onCancel, loading = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    species: '',
    breed: '',
    age: '',
    gender: '',
    color: '',
    image: '',
    status: 'Available',
    description: '',
    health: '',
    temperament: '',
  });

  useEffect(() => {
    if (pet) {
      setFormData({
        name: pet.name || '',
        species: pet.species || pet.type || '',
        breed: pet.breed || '',
        age: pet.age || pet.ageLabel || '',
        gender: pet.gender || '',
        color: pet.color || '',
        image: pet.image || pet.image_url || pet.mainImage || '',
        status: pet.status || 'Available',
        description: pet.description || pet.background || '',
        health: pet.health ? (Array.isArray(pet.health) ? pet.health.join(', ') : pet.health) : '',
        temperament: pet.temperament || '',
      });
    }
  }, [pet]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Species *</label>
          <select
            name="species"
            value={formData.species}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
          >
            <option value="">Select Species</option>
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
            <option value="Rabbit">Rabbit</option>
            <option value="Bird">Bird</option>
            <option value="Farm Animal">Farm Animal</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Breed *</label>
          <input
            type="text"
            name="breed"
            value={formData.breed}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Age *</label>
          <input
            type="text"
            name="age"
            value={formData.age}
            onChange={handleChange}
            required
            placeholder="e.g., 2 years, 6 months"
            className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Gender *</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Unknown">Unknown</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Color</label>
          <input
            type="text"
            name="color"
            value={formData.color}
            onChange={handleChange}
            className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Status *</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
          >
            <option value="Available">Available</option>
            <option value="Adopted">Adopted</option>
            <option value="Hidden">Hidden</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Image URL *</label>
          <input
            type="url"
            name="image"
            value={formData.image}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Health Information</label>
        <input
          type="text"
          name="health"
          value={formData.health}
          onChange={handleChange}
          placeholder="e.g., Vaccinated, Dewormed, Medical records"
          className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-[#1F2E2F] mb-2">Temperament</label>
        <input
          type="text"
          name="temperament"
          value={formData.temperament}
          onChange={handleChange}
          className="w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
        />
      </div>
      <div className="flex gap-4 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-[#E3E7E6] px-6 py-2 font-semibold text-[#4A5562] hover:bg-[#F5FBF9] transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[#1A8D84] px-6 py-2 font-semibold text-white shadow hover:bg-[#15766E] transition disabled:opacity-50"
        >
          {loading ? 'Saving...' : pet ? 'Update Pet' : 'Add Pet'}
        </button>
      </div>
    </form>
  );
};

export default PetForm;



