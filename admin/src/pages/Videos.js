import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Eye, Edit, Trash2, Upload, Calendar, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Videos = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    fetchVideos();
  }, [search, status]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status !== 'all') params.append('status', status);

      const response = await axios.get(`/api/admin/videos?${params}`);
      setVideos(response.data.data.videos);
    } catch (error) {
      console.error('Failed to fetch videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (videoId) => {
    try {
      await axios.patch(`/api/admin/videos/${videoId}/publish`);
      fetchVideos();
      toast.success('Video published successfully');
    } catch (error) {
      toast.error('Failed to publish video');
    }
  };

  const handleUnpublish = async (videoId) => {
    try {
      await axios.patch(`/api/admin/videos/${videoId}/unpublish`);
      fetchVideos();
      toast.success('Video unpublished successfully');
    } catch (error) {
      toast.error('Failed to unpublish video');
    }
  };

  const handleDelete = async (videoId) => {
    if (!confirm('Are you sure you want to delete this video?')) return;
    
    try {
      await axios.delete(`/api/admin/videos/${videoId}`);
      fetchVideos();
      toast.success('Video deleted successfully');
    } catch (error) {
      toast.error('Failed to delete video');
    }
  };

  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Videos</h1>
          <p className="text-gray-400">Manage your video content</p>
        </div>
        <a
          href="/admin/videos/new"
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Video
        </a>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search videos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 w-full input-field"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-2 input-field"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Videos Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-4 font-medium text-gray-400">Video</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Series</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Duration</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Views</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Status</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Published</th>
                <th className="text-right py-4 px-4 font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((video) => (
                <tr key={video._id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={video.thumbnailUrl || '/placeholder.jpg'}
                        alt={video.title}
                        className="w-16 h-10 object-cover rounded-lg"
                      />
                      <div>
                        <p className="text-white font-medium truncate max-w-xs">{video.title}</p>
                        <p className="text-gray-400 text-sm">{video.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-gray-300">
                      {video.series?.title || 'Standalone'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-gray-300">
                    {formatDuration(video.duration)}
                  </td>
                  <td className="py-4 px-4 text-gray-300">
                    {video.viewCount?.toLocaleString() || 0}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      video.isPublished 
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {video.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-gray-300">
                    {video.publishedAt 
                      ? new Date(video.publishedAt).toLocaleDateString()
                      : 'Not published'
                    }
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <a
                        href={`/admin/videos/${video._id}/edit`}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                      >
                        <Edit className="w-4 h-4 text-gray-400" />
                      </a>
                      {video.isPublished ? (
                        <button
                          onClick={() => handleUnpublish(video._id)}
                          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <Eye className="w-4 h-4 text-gray-400" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePublish(video._id)}
                          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <Upload className="w-4 h-4 text-gray-400" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(video._id)}
                        className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {videos.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-400">No videos found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Videos;