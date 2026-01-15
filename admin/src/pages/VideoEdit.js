import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Eye, EyeOff, Calendar, Upload, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const VideoEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [series, setSeries] = useState([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isPublished, setIsPublished] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm();

  useEffect(() => {
    if (isEditing) {
      fetchVideo();
    }
    fetchSeries();
  }, [id]);

  const fetchVideo = async () => {
    try {
      const response = await axios.get(`/api/admin/videos/${id}`);
      const video = response.data.data.video;
      
      setValue('title', video.title);
      setValue('description', video.description);
      setValue('category', video.category);
      setValue('quality', video.quality);
      setValue('seriesId', video.series?._id || '');
      setValue('episodeNumber', video.episodeNumber || '');
      setValue('seasonNumber', video.seasonNumber || '');
      setValue('tags', video.tags?.join(', ') || '');
      setVideoUrl(video.videoUrl);
      setThumbnailUrl(video.thumbnailUrl);
      setIsPublished(video.isPublished);
    } catch (error) {
      console.error('Failed to fetch video:', error);
    }
  };

  const fetchSeries = async () => {
    try {
      const response = await axios.get('/api/admin/series');
      setSeries(response.data.data.series);
    } catch (error) {
      console.error('Failed to fetch series:', error);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const videoData = {
        ...data,
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        videoUrl,
        thumbnailUrl
      };

      if (isEditing) {
        await axios.patch(`/api/admin/videos/${id}`, videoData);
        toast.success('Video updated successfully');
      } else {
        await axios.post('/api/admin/videos', videoData);
        toast.success('Video created successfully');
      }
      
      navigate('/admin/videos');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save video');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('video', file);

      try {
        const response = await axios.post('/api/upload/admin/video', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setVideoUrl(response.data.data.videoUrl);
        toast.success('Video uploaded successfully');
      } catch (error) {
        toast.error('Failed to upload video');
      }
    }
  };

  const handleImageUpload = async (event) => {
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

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">
            {isEditing ? 'Edit Video' : 'Add New Video'}
          </h1>
          <p className="text-gray-400">
            {isEditing ? 'Update video information and settings' : 'Add a new video to your platform'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin/videos')}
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
                  Video Title *
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Enter video title"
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
                  placeholder="Enter video description"
                  {...register('description', { required: 'Description is required' })}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Category
                  </label>
                  <select className="input-field" {...register('category')}>
                    <option value="episode">Episode</option>
                    <option value="behind_the_scenes">Behind the Scenes</option>
                    <option value="interview">Interview</option>
                    <option value="trailer">Trailer</option>
                    <option value="highlight">Highlight</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Quality
                  </label>
                  <select className="input-field" {...register('quality')}>
                    <option value="720p">720p</option>
                    <option value="1080p">1080p</option>
                    <option value="4K">4K</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Series
                </label>
                <select className="input-field" {...register('seriesId')}>
                  <option value="">Select a series (optional)</option>
                  {series.map((s) => (
                    <option key={s._id} value={s._id}>{s.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Season Number
                  </label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="1"
                    min="1"
                    {...register('seasonNumber', { min: 1 })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Episode Number
                  </label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="1"
                    min="1"
                    {...register('episodeNumber', { min: 1 })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tags
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="action, drama, entertainment (comma-separated)"
                  {...register('tags')}
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Video Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Video File *
                </label>
                <div className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center">
                  {videoUrl ? (
                    <div className="space-y-4">
                      <div className="aspect-video bg-black rounded-lg overflow-hidden">
                        <video 
                          src={videoUrl} 
                          className="w-full h-full object-contain"
                          controls
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => document.getElementById('video-upload').click()}
                        className="btn-secondary"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Replace Video
                      </button>
                      <input
                        id="video-upload"
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                      <div>
                        <p className="text-white font-medium">Upload video</p>
                        <p className="text-gray-400 text-sm">MP4, MOV, AVI (max 500MB)</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => document.getElementById('video-upload').click()}
                        className="btn-primary"
                      >
                        Choose File
                      </button>
                      <input
                        id="video-upload"
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
              </div>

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
                          alt="Thumbnail"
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
                        onChange={handleImageUpload}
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
                        onChange={handleImageUpload}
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
                        {isPublished ? 'Video is published and visible to users' : 'Video is in draft mode'}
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
                      {isPublished ? (
                        <>
                          <Eye className="w-4 h-4" />
                          Published
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-4 h-4" />
                          Draft
                        </>
                      )}
                    </button>
                  </div>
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
              {isEditing ? 'Update Video' : 'Create Video'}
            </button>
            
            <button
              type="button"
              onClick={() => navigate('/admin/videos')}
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

export default VideoEdit;