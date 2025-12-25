import { Document } from '../types';

interface PreviewModalProps {
  document: Document | null;
  onClose: () => void;
}

export default function PreviewModal({ document, onClose }: PreviewModalProps) {
  if (!document) return null;

  const ext = document.filePath.split('.').pop()?.toLowerCase() || '';
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
  const isPdf = ext === 'pdf';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-[60]" onClick={onClose}>
      <div className="relative max-w-5xl w-full max-h-full flex flex-col" onClick={e => e.stopPropagation()}>
         <button onClick={onClose} className="absolute -top-10 right-0 text-white text-xl hover:text-gray-300">✕ بستن</button>
         
         <div className="bg-white rounded-lg overflow-hidden flex-1 flex flex-col shadow-2xl">
            <div className="p-3 border-b flex justify-between items-center bg-gray-50 shrink-0">
                <h3 className="font-bold truncate max-w-md">{document.title}</h3>
                <a href={document.filePath} target="_blank" rel="noopener noreferrer" className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">دانلود / باز کردن</a>
            </div>
            <div className="flex-1 overflow-auto bg-gray-200 flex items-center justify-center min-h-[50vh]">
                {isImage && <img src={document.filePath} alt={document.title} className="max-w-full max-h-[80vh] object-contain" />}
                {isPdf && <iframe src={document.filePath} className="w-full h-[80vh]" title="PDF Preview" />}
                {!isImage && !isPdf && (
                    <div className="text-center p-10">
                        <p className="text-gray-600 mb-4">پیش‌نمایش برای این فایل در دسترس نیست.</p>
                        <a href={document.filePath} className="text-blue-600 underline" target="_blank">دانلود فایل</a>
                    </div>
                )}
            </div>
         </div>
      </div>
    </div>
  );
}

