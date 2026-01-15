import React, { useState, useEffect } from 'react';
import { Film, Search, Filter, Plus, Edit, Trash2, Eye, Calendar, Play } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Series = () => {
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    fetchSeries();
  }, [search, status]);

  const fetchSeries = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status !== 'all') params.append('status', status);

      const response = await axios.get(`/api/admin/series?${params}`);
      setSeries(response.data.data.series);
    } catch (error) {
      console.error('Failed to fetch series:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (seriesId) => {
    if (!confirm('Are you sure you want to delete this series? This will also delete all videos in this series.')) return;
    
    try {
      await axios.delete(`/api/admin/series/${seriesId}`);
      fetchSeries();
      toast.success('Series deleted successfully');
    } catch (error) {
      toast.error('Failed to delete series');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
          <h1 className="text-3xl font-black text-white mb-2">Series</h1>
          <p className="text-gray-400">Manage your video series and seasons</p>
        </div>
        <a
          href="/admin/series/new"
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Series
        </a>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search series..."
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
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="hiatus">Hiatus</option>
        </select>
      </div>

      {/* Series Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {series.map((seriesItem) => (
          <div key={seriesItem._id} className="card-hover group">
            {/* Thumbnail */}
            <div className="relative aspect-video mb-4 rounded-xl overflow-hidden">
              <img
                src={seriesItem.thumbnailUrl || '/placeholder.jpg'}
                alt={seriesItem.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              {/* Featured Badge */}
              {seriesItem.featured && (
                <div className="absolute top-3 right-3 px-2 py-1 bg-primary/20 text-primary text-xs font-medium rounded-full border border-primary/30">
                  Featured
                </div>
              )}
              
              {/* Status Badge */}
              <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 text-white text-xs font-medium rounded-full backdrop-blur-sm">
                {seriesItem.status}
              </div>
              
              {/* Play Button */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button className="w-16 h-16 bg-primary/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 text-white ml-1" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-3">
              <div>
                <h3 className="text-xl font-bold text-white mb-1 line-clamp-2">
                  {seriesItem.title}
                </h3>
                <p className="text-gray-400 text-sm line-clamp-2">
                  {seriesItem.description}
                </p>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-gray-300">
                    <Film className="w-4 h-4" />
                    <span>{seriesItem.totalEpisodes} episodes</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-300">
                    <Calendar className="w-4 h-4" />
                    <span>{seriesItem.totalSeasons} seasons</span>
                  </div>
                </div>
              </div>

              {/* Genres */}
              {seriesItem.genre && seriesItem.genre.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {seriesItem.genre.slice(0, 3).map((genre, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-white/10 text-white text-xs rounded-full"
                    >
                      {genre}
                    </span>
                  ))}
                  {seriesItem.genre.length > 3 && (
                    <span className="px-2 py-1 bg-white/10 text-white text-xs rounded-full">
                      +{seriesItem.genre.length - 3}
                    </span>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                <a
                  href={`/admin/series/${seriesItem._id}/edit`}
                  className="flex-1 btn-secondary flex items-center justify-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </a>
                <button
                  onClick={() => handleDelete(seriesItem._id)}
                  className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {series.length === 0 && (
        <div className="text-center py-12">
          <Film className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No series found</p>
          <a
            href="/admin/series/new"
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Your First Series
          </a>
        </div>
      )}
    </div>
  );
};

export default Series;