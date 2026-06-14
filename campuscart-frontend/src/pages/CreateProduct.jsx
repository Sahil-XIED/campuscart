// campuscart-frontend/src/pages/CreateProduct.jsx

import { useState }          from 'react';
import { useNavigate }       from 'react-router-dom';
import { useForm }           from 'react-hook-form';
import { productAPI }        from '../api/product.api';

const CATEGORIES = [
  'books','notes','electronics','lab-equipment',
  'hostel-items','stationery','sports','other',
];
const CONDITIONS = ['new','like-new','good','fair','poor'];

const CreateProduct = () => {
  const navigate                        = useNavigate();
  const [images,     setImages]         = useState([]);
  const [previews,   setPreviews]       = useState([]);
  const [loading,    setLoading]        = useState(false);
  const [error,      setError]          = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm();

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
      setError('Maximum 5 images allowed');
      return;
    }
    setImages((prev) => [...prev, ...files]);
    const newPreviews = files.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreviews]);
    setError('');
  };

  const removeImage = (index) => {
    setImages((prev)   => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data) => {
    if (images.length === 0) {
      setError('Please add at least one image');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v) formData.append(k, v);
      });
      images.forEach((img) => formData.append('images', img));

      const res = await productAPI.create(formData);
      navigate(`/products/${res.data.data.product._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-xl font-medium text-gray-900 mb-6">Create a listing</h1>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-sm
                        rounded-lg px-4 py-3 mb-5">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        {/* Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Photos <span className="text-gray-400 font-normal">(up to 5)</span>
          </label>
          <div className="flex flex-wrap gap-3">
            {previews.map((src, i) => (
              <div key={i} className="relative w-20 h-20">
                <img src={src} alt=""
                     className="w-full h-full object-cover rounded-lg border border-gray-200" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white
                             rounded-full text-xs flex items-center justify-center leading-none"
                >
                  ×
                </button>
              </div>
            ))}
            {previews.length < 5 && (
              <label className="w-20 h-20 border-2 border-dashed border-gray-300
                                rounded-lg flex flex-col items-center justify-center
                                cursor-pointer hover:border-primary-400 transition-colors
                                text-gray-400 hover:text-primary-500">
                <span className="text-2xl leading-none">+</span>
                <span className="text-xs mt-1">Add</span>
                <input type="file" accept="image/*" multiple
                       onChange={handleImageChange} className="hidden" />
              </label>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Title
          </label>
          <input
            type="text"
            placeholder="e.g. Physics NCERT Class 12"
            className={`input-field ${errors.title ? 'border-red-300' : ''}`}
            {...register('title', {
              required:  'Title is required',
              minLength: { value: 3, message: 'Title must be at least 3 characters' },
            })}
          />
          {errors.title && (
            <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Description
          </label>
          <textarea
            rows={4}
            placeholder="Describe your item — condition, edition, usage history..."
            className={`input-field resize-none ${errors.description ? 'border-red-300' : ''}`}
            {...register('description', {
              required:  'Description is required',
              minLength: { value: 10, message: 'At least 10 characters' },
            })}
          />
          {errors.description && (
            <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
          )}
        </div>

        {/* Price row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Selling price (₹)
            </label>
            <input
              type="number"
              min="0"
              placeholder="150"
              className={`input-field ${errors.price ? 'border-red-300' : ''}`}
              {...register('price', {
                required: 'Price is required',
                min:      { value: 0, message: 'Price cannot be negative' },
              })}
            />
            {errors.price && (
              <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Original price (₹) <span className="text-gray-400 font-normal">optional</span>
            </label>
            <input
              type="number"
              min="0"
              placeholder="300"
              className="input-field"
              {...register('originalPrice')}
            />
          </div>
        </div>

        {/* Category + Condition row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Category
            </label>
            <select
              className={`input-field ${errors.category ? 'border-red-300' : ''}`}
              {...register('category', { required: 'Category is required' })}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="capitalize">{c}</option>
              ))}
            </select>
            {errors.category && (
              <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Condition
            </label>
            <select
              className={`input-field ${errors.condition ? 'border-red-300' : ''}`}
              {...register('condition', { required: 'Condition is required' })}
            >
              <option value="">Select condition</option>
              {CONDITIONS.map((c) => (
                <option key={c} value={c} className="capitalize">{c}</option>
              ))}
            </select>
            {errors.condition && (
              <p className="text-red-500 text-xs mt-1">{errors.condition.message}</p>
            )}
          </div>
        </div>

        {/* Location + Tags */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Location <span className="text-gray-400 font-normal">optional</span>
            </label>
            <input
              type="text"
              placeholder="IIT Delhi, Hostel 5"
              className="input-field"
              {...register('location')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Tags <span className="text-gray-400 font-normal">comma separated</span>
            </label>
            <input
              type="text"
              placeholder="physics, ncert, class12"
              className="input-field"
              {...register('tags')}
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1"
          >
            {loading ? 'Publishing...' : 'Publish listing'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateProduct;