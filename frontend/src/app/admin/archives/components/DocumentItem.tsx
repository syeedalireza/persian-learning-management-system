import { Document } from '../types';

interface DocumentItemProps {
  document: Document;
  onDelete: (id: string) => void;
  onPreview: (doc: Document) => void;
}

export default function DocumentItem({ document, onDelete, onPreview }: DocumentItemProps) {
  const ext = document.filePath.split('.').pop()?.toLowerCase() || '';
  
  const getIcon = () => {
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
       return (
        <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
       );
    }
    if (ext === 'pdf') {
        return (
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
        );
    }
    return (
        <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    );
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all relative group h-40 flex flex-col">
      <div className="flex items-start justify-between mb-2">
        <div className="p-2 bg-gray-50 rounded-lg">
            {getIcon()}
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(document.id); }}
          className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
      
      <h3 
        className="font-medium text-gray-800 truncate cursor-pointer hover:text-blue-600 mb-1"
        onClick={() => onPreview(document)}
        title={document.title}
      >
        {document.title}
      </h3>
      
      <div className="flex flex-wrap gap-1 mb-auto overflow-hidden h-6">
        {document.tags?.slice(0, 2).map(tag => (
          <span key={tag} className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
            {tag}
          </span>
        ))}
      </div>

      <div className="text-xs text-gray-400 flex flex-col gap-1 mt-2 border-t pt-2">
         {document.physicalLocation && (
             <div className="flex items-center gap-1 truncate" title={document.physicalLocation.title}>
                 <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0"></span>
                 {document.physicalLocation.title}
             </div>
         )}
         <div>{new Date(document.createdAt).toLocaleDateString('fa-IR')}</div>
      </div>
    </div>
  );
}

