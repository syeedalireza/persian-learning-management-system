'use client';

import { useState, useEffect } from 'react';
import api from '@/utils/api';
import { ArchiveFolder, Document } from './types';
import FolderItem from './components/FolderItem';
import DocumentItem from './components/DocumentItem';
import LocationManager from './components/LocationManager';
import UploadModal from './components/UploadModal';
import CreateFolderModal from './components/CreateFolderModal';
import PreviewModal from './components/PreviewModal';

export default function ArchivesPage() {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<{id: string, title: string}[]>([]);
  
  const [folders, setFolders] = useState<ArchiveFolder[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showLocationManager, setShowLocationManager] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);

  useEffect(() => {
    fetchContents();
  }, [currentFolderId]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      
      const folderRes = await api.get('/archives/folders', { 
        params: currentFolderId ? { parentId: currentFolderId } : {} 
      });
      
      const docRes = await api.get('/archives/documents', {
        params: { folderId: currentFolderId || 'null' }
      });

      setFolders(folderRes.data);
      setDocuments(docRes.data);
    } catch (error) {
      console.error('Failed to fetch contents', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFolderClick = (folder: ArchiveFolder) => {
    setBreadcrumbs([...breadcrumbs, { id: folder.id, title: folder.title }]);
    setCurrentFolderId(folder.id);
  };

  const handleBreadcrumbClick = (index: number) => {
    if (index === -1) {
        setBreadcrumbs([]);
        setCurrentFolderId(null);
    } else {
        const newCrumbs = breadcrumbs.slice(0, index + 1);
        setBreadcrumbs(newCrumbs);
        setCurrentFolderId(newCrumbs[newCrumbs.length - 1].id);
    }
  };

  const handleDeleteDocument = async (id: string) => {
      if(!confirm('آیا از حذف این سند اطمینان دارید؟')) return;
      try {
          await api.delete(`/archives/documents/${id}`);
          fetchContents();
      } catch (error) {
          console.error(error);
          alert('خطا در حذف سند');
      }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header & Actions */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">آرشیو اسناد</h1>
            <p className="text-gray-500 mt-1">مدیریت فایل‌ها، پوشه‌ها و بایگانی فیزیکی</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowLocationManager(true)}
              className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              مدیریت موقعیت‌ها
            </button>
            <button
              onClick={() => setShowCreateFolderModal(true)}
              className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                 <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
              پوشه جدید
            </button>
            <button
              onClick={() => setShowUploadModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-md"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              بارگذاری سند
            </button>
          </div>
        </div>

        {/* Breadcrumbs */}
        <div className="bg-white p-3 rounded-xl shadow-sm mb-6 flex items-center text-sm overflow-x-auto whitespace-nowrap">
            <button 
                onClick={() => handleBreadcrumbClick(-1)}
                className={`flex items-center hover:bg-gray-100 px-2 py-1 rounded ${breadcrumbs.length === 0 ? 'font-bold text-gray-800' : 'text-blue-600'}`}
            >
                <svg className="w-5 h-5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                خانه
            </button>
            {breadcrumbs.map((crumb, index) => (
                <div key={crumb.id} className="flex items-center">
                    <span className="text-gray-400 mx-2">/</span>
                    <button 
                        onClick={() => handleBreadcrumbClick(index)}
                        className={`hover:bg-gray-100 px-2 py-1 rounded ${index === breadcrumbs.length - 1 ? 'font-bold text-gray-800' : 'text-blue-600'}`}
                    >
                        {crumb.title}
                    </button>
                </div>
            ))}
        </div>

        {/* Content Area */}
        {loading ? (
             <div className="text-center py-20 text-gray-500">در حال بارگذاری...</div>
        ) : (
            <>
                {(folders.length === 0 && documents.length === 0) ? (
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
                        <div className="text-gray-400 mb-2">این پوشه خالی است</div>
                        <button onClick={() => setShowUploadModal(true)} className="text-blue-600 hover:underline">
                            اولین سند را بارگذاری کنید
                        </button>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Folders Section */}
                        {folders.length > 0 && (
                            <div>
                                <h2 className="text-lg font-bold text-gray-700 mb-4 px-1">پوشه‌ها</h2>
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                    {folders.map(folder => (
                                        <FolderItem 
                                            key={folder.id} 
                                            folder={folder} 
                                            onClick={() => handleFolderClick(folder)} 
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Documents Section */}
                        {documents.length > 0 && (
                            <div>
                                <h2 className="text-lg font-bold text-gray-700 mb-4 px-1">اسناد</h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                    {documents.map(doc => (
                                        <DocumentItem 
                                            key={doc.id} 
                                            document={doc} 
                                            onDelete={handleDeleteDocument}
                                            onPreview={setPreviewDoc}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </>
        )}

        {/* Modals */}
        <UploadModal 
            isOpen={showUploadModal} 
            onClose={() => setShowUploadModal(false)}
            onSuccess={fetchContents}
            currentFolderId={currentFolderId}
        />
        
        <CreateFolderModal
            isOpen={showCreateFolderModal}
            onClose={() => setShowCreateFolderModal(false)}
            onSuccess={fetchContents}
            parentId={currentFolderId}
        />

        <LocationManager 
            isOpen={showLocationManager}
            onClose={() => setShowLocationManager(false)}
        />

        <PreviewModal 
            document={previewDoc}
            onClose={() => setPreviewDoc(null)}
        />

      </div>
    </div>
  );
}
