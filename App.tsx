import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import CommunityPage from './pages/CommunityPage';
import PostPage from './pages/PostPage';
import UserProfilePage from './pages/UserProfilePage';
import CreatePostPage from './pages/CreatePostPage';
import EditPostPage from './pages/EditPostPage';
import Sidebar from './components/Sidebar';
import UserListPage from './pages/UserListPage';
import CommunitySettingsPage from './pages/CommunitySettingsPage';
import SearchPage from './pages/SearchPage';
import NotificationsPage from './pages/NotificationsPage';
import SavedPostsPage from './pages/SavedPostsPage';
import SettingsPage from './pages/SettingsPage';
import DMPage from './pages/DMPage';

function App() {
  return (
    <AppProvider>
      <HashRouter>
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
          <Header />
          <main className="container mx-auto px-2 sm:px-4 py-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-2/3 lg:w-3/4">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/c/:communityName" element={<CommunityPage />} />
                  <Route path="/c/:communityName/posts/:postId" element={<PostPage />} />
                  <Route path="/c/:communityName/posts/:postId/edit" element={<EditPostPage />} />
                  <Route path="/c/:communityName/settings" element={<CommunitySettingsPage />} />
                  <Route path="/users/:username" element={<UserProfilePage />} />
                  <Route path="/users/:username/posts/:postId" element={<PostPage />} />
                  <Route path="/users/:username/posts/:postId/edit" element={<EditPostPage />} />
                  <Route path="/users/:username/followers" element={<UserListPage listType="followers" />} />
                  <Route path="/users/:username/following" element={<UserListPage listType="following" />} />
                  <Route path="/submit" element={<CreatePostPage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/saved" element={<SavedPostsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/dms" element={<DMPage />} />
                  <Route path="/dms/:conversationId" element={<DMPage />} />
                </Routes>
              </div>
              <div className="w-full md:w-1/3 lg:w-1/4">
                <Sidebar />
              </div>
            </div>
          </main>
        </div>
      </HashRouter>
    </AppProvider>
  );
}

export default App;