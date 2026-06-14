/* eslint-disable no-unused-vars */
// campuscart-frontend/src/pages/EditProduct.jsx

import { useState, useEffect }          from 'react';
import { useParams, useNavigate }       from 'react-router-dom';
import { useForm }                      from 'react-hook-form';
import { productAPI }                   from '../api/product.api';

const CATEGORIES = [
  'books','notes','electronics','lab-equipment',
  'hostel-items','stationery','sports','other',
];
const CONDITIONS  = ['new','like-new','good','fair','poor'];
const STATUSES    = ['active','sold','inactive'];

const EditProduct = () => {
  const { id }                          = useParams();
  const navigate                        = useNavigate();
  const [loading,  setLoading]          = useState(true);
  const [saving,   setSaving]           = useState(false);
  const [error,    setError]            = useState('');
  const [deleting, setDeleting]         = useState(false);

  // eslint-disable-next-line no-unused-vars
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await productAPI.getById(id);
        const p   = res.data.data.product;
        reset({
          title:         p.title,
          description:   p.description,
          price:         p.price,
          originalPrice: p.originalPrice || '',
          category:      p.category,
          condition:     p.condition,
          location:      p.location || '',
          tags:          p.tags?.join(',') || '',
          status:        p.status,
        });
      } catch {
        setError('Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    setError('');
    try {
      await productAPI.update(id, data);
      navigate(`/products/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this listing permanently?')) return;
    setDeleting(true);
    try {
      await productAPI.delete(id);
      navigate('/dashboard');
    } catch (err) {
      setError('Delete failed');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 animate-pulse space-y-4">
        {[1,2,3,4].map((i) => (
          <div key={i} className="h-10 bg-gray-200 rounded" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-medium text-gray-900">Edit listing</h1>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-sm text-red-500 hover:text-red-700 transition-colors
                     disabled:opacity-50"
        >
          {deleting ? 'Deleting...' : 'Delete listing'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-sm
                        rounded-lg px-4 py-3 mb-5">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
          <input type="text" className="input-field" {...register('title', { required: true })} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
          <textarea rows={4} className="input-field resize-none"
            {...register('description', { required: true })} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Price (₹)</label>
            <input type="number" className="input-field" {...register('price', { required: true })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Original price (₹)</label>
            <input type="number" className="input-field" {...register('originalPrice')} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
            <select className="input-field" {...register('category')}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Condition</label>
            <select className="input-field" {...register('condition')}>
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
            <select className="input-field" {...register('status')}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
            <input type="text" className="input-field" {...register('location')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags</label>
            <input type="text" className="input-field" {...register('tags')} />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;