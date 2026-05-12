import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Tag, DollarSign, Loader2, AlertCircle } from 'lucide-react';
import { apiConfig } from '../config/appConfig';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${apiConfig.baseUrl}/items/${id}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data) => {
        setItem(data);
        setError(null);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError('Failed to load item. Returning to items list...');
          setTimeout(() => navigate('/'), 2000);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="ml-2 text-gray-600">Loading item details...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!item) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Items
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-linear-to-r from-blue-600 to-blue-700 p-8">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-4 rounded-lg">
                <Package className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">{item.name}</h1>
                <p className="text-blue-100">Item ID: {item.id}</p>
              </div>
            </div>
          </div>

          <div className="p-8 flex flex-col gap-8">
            <div className="">
              <div className="flex items-center gap-3 mb-2">
                <Tag className="w-5 h-5 text-gray-400" />
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Category</label>
              </div>
              <p className="text-xl text-gray-900 ml-8">{item.category}</p>
            </div>

            <div className="">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign className="w-5 h-5 text-gray-400" />
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Price</label>
              </div>
              <p className="text-3xl font-bold text-blue-600 ml-8">${Number(item.price).toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ItemDetail;
