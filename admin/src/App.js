import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Videos from './pages/Videos';
import VideoEdit from './pages/VideoEdit';
import Series from './pages/Series';
import SeriesEdit from './pages/SeriesEdit';
import Users from './pages/Users';
import Subscriptions from './pages/Subscriptions';
import Settings from './pages/Settings';
import Services from './pages/Services';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Layout />} />
      <Route path="/*" element={
        <Layout>
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/videos/new" element={<VideoEdit />} />
            <Route path="/videos/:id/edit" element={<VideoEdit />} />
            <Route path="/series" element={<Series />} />
            <Route path="/series/new" element={<SeriesEdit />} />
            <Route path="/series/:id/edit" element={<SeriesEdit />} />
            <Route path="/users" element={<Users />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/services" element={<Services />} />
            <Route path="/" element={<Dashboard />} />
          </Routes>
        </Layout>
      } />
    </Routes>
  );
}

export default App;