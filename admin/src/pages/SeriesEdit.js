import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Plus, X, Upload } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const SeriesEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [seasons, setSeasons] = useState([]);
  const [isPublished, setIsPublished] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm();

  useEffect(() => {
    if (isEditing) {
      fetchSeries();
    }
  }, [id]);

  const fetchSeries = async () => {
    try {
      const response = await axios.get(`/api/admin/series/${id}`);
      const series = response.data.data.series;
      
      setValue('title', series.title);
      setValue('description', series.description);
      setValue('status', series.status);
      setValue('genre', series.genre?.join(', ') || '');
      setValue('tags', series.tags?.join(', ') || '');
      setValue('featured', series.featured);
      setThumbnailUrl(series.thumbnailUrl);
      setBannerUrl(series.bannerUrl);
      setSeasons(series.seasons || []);
      setIsPublished(series.isPublished);
    } catch (error) {
      console.error('Failed to fetch series:', error);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const seriesData = {
        ...data,
        genre: data.genre ? data.genre.split(',').map(g => g.trim()).filter(g => g) : [],
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(t => t) : [],
        thumbnailUrl,
        bannerUrl,
        seasons
      };

      if (isEditing) {
        await axios.patch(`/api/admin/series/${id}`, seriesData);
        toast.success('Series updated successfully');
      } else {
        await axios.post('/api/admin/series', seriesData);
        toast.success('Series created successfully');
      }
      
      navigate('/admin/series');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save series');
    } finally {
      setLoading(false);
    }
  };

  const handleThumbnailUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('image', file);

      try {
        const response = await axios.post('/api/upload/admin/image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setThumbnailUrl(response.data.data.imageUrl);
        toast.success('Thumbnail uploaded successfully');
      } catch (error) {
        toast.error('Failed to upload thumbnail');
      }
    }
  };

  const handleBannerUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('image', file);

      try {
        const response = await axios.post('/api/upload/admin/image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setBannerUrl(response.data.data.imageUrl);
        toast.success('Banner uploaded successfully');
      } catch (error) {
        toast.error('Failed to upload banner');
      }
    }
  };

  const addSeason = () => {
    const newSeason = {
      seasonNumber: seasons.length + 1,
      title: `Season ${seasons.length + 1}`,
      description: '',
      episodeCount: 0,
      thumbnailUrl: '',
      isPublished: false
    };
    setSeasons([...seasons, newSeason]);
  };

  const updateSeason = (index, field, value) => {
    const updatedSeasons = [...seasons];
    updatedSeasons[index] = { ...updatedSeasons[index], [field]: value };
    setSeasons(updatedSeasons);
  };

  const removeSeason = (index) => {
    const updatedSeasons = seasons.filter((_, i) => i !== index);
    // Renumber seasons
    const renumberedSeasons = updatedSeasons.map((season, i) => ({
      ...season,
      seasonNumber: i + 1
    }));
    setSeasons(renumberedSeasons);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">
            {isEditing ? 'Edit Series' : 'Add New Series'}
          </h1>
          <p className="text-gray-400">
            {isEditing ? 'Update series information and seasons' : 'Create a new video series'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin/series')}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Series Title *
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Enter series title"
                  {...register('title', { required: 'Title is required' })}
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  className="input-field min-h-[120px] resize-none"
                  placeholder="Enter series description"
                  {...register('description', { required: 'Description is required' })}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Status
                  </label>
                  <select className="input-field" {...register('status')}>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="hiatus">Hiatus</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Featured
                  </label>
                  <select className="input-field" {...register('featured')}>
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Genre
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="reality, drama, comedy (comma-separated)"
                  {...register('genre')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tags
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="entertainment, lifestyle, trending (comma-separated)"
                  {...register('tags')}
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Thumbnail Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Thumbnail *
                </label>
                <div className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center">
                  {thumbnailUrl ? (
                    <div className="space-y-4">
                      <div className="aspect-video bg-black rounded-lg overflow-hidden">
                        <img 
                          src={thumbnailUrl} 
                          alt="Series Thumbnail"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => document.getElementById('thumbnail-upload').click()}
                        className="btn-secondary"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Replace Thumbnail
                      </button>
                      <input
                        id="thumbnail-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailUpload}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                      <div>
                        <p className="text-white font-medium">Upload thumbnail</p>
                        <p className="text-gray-400 text-sm">JPG, PNG, WebP (max 10MB)</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => document.getElementById('thumbnail-upload').click()}
                        className="btn-primary"
                      >
                        Choose File
                      </button>
                      <input
                        id="thumbnail-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Banner Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Banner (Optional)
                </label>
                <div className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center">
                  {bannerUrl ? (
                    <div className="space-y-4">
                      <div className="aspect-video bg-black rounded-lg overflow-hidden">
                        <img 
                          src={bannerUrl} 
                          alt="Series Banner"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => document.getElementById('banner-upload').click()}
                        className="btn-secondary"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Replace Banner
                      </button>
                      <input
                        id="banner-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleBannerUpload}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                      <div>
                        <p className="text-white font-medium">Upload banner</p>
                        <p className="text-gray-400 text-sm">JPG, PNG, WebP (max 10MB)</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => document.getElementById('banner-upload').click()}
                        className="btn-secondary"
                      >
                        Choose File
                      </button>
                      <input
                        id="banner-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleBannerUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Publishing Options */}
              {isEditing && (
                <div className="card-hover p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Publish Status</p>
                      <p className="text-gray-400 text-sm">
                        {isPublished ? 'Series is published and visible to users' : 'Series is in draft mode'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPublished(!isPublished)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                        isPublished 
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                          : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      }`}
                    >
                      {isPublished ? 'Published' : 'Draft'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Seasons Management */}
          <div className="pt-6 border-t border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-white">Seasons</h3>
              <button
                type="button"
                onClick={addSeason}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Season
              </button>
            </div>

            <div className="space-y-4">
              {seasons.map((season, index) => (
                <div key={index} className="card p-4">
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="text-white font-medium">Season {season.seasonNumber}</h4>
                    <button
                      type="button"
                      onClick={() => removeSeason(index)}
                      className="p-1 rounded hover:bg-red-500/10 transition-colors"
                    >
                      <X className="w-4 h-4 text-red-400" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Season Title
                      </label>
                      <input
                        type="text"
                        className="input-field"
                        value={season.title}
                        onChange={(e) => updateSeason(index, 'title', e.target.value)}
                        placeholder="Season Title"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Episode Count
                      </label>
                      <input
                        type="number"
                        className="input-field"
                        value={season.episodeCount}
                        onChange={(e) => updateSeason(index, 'episodeCount', parseInt(e.target.value) || 0)}
                        placeholder="0"
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      className="input-field min-h-[80px] resize-none"
                      value={season.description}
                      onChange={(e) => updateSeason(index, 'description', e.target.value)}
                      placeholder="Season description"
                    />
                  </div>

                  <div className="flex items-center gap-4 mt-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={season.isPublished}
                        onChange={(e) => updateSeason(index, 'isPublished', e.target.checked)}
                        className="rounded"
                      />
                      <span className="text-sm text-gray-300">Published</span>
                    </label>
                  </div>
                </div>
              ))}

              {seasons.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-400">No seasons added yet. Click "Add Season" to create your first season.</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 pt-6 border-t border-white/10">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? (
                <div className="spinner w-4 h-4"></div>
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isEditing ? 'Update Series' : 'Create Series'}
            </button>
            
            <button
              type="button"
              onClick={() => navigate('/admin/series')}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SeriesEdit;