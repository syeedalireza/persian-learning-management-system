import { ArchiveFolder } from '../types';

interface FolderItemProps {
  folder: ArchiveFolder;
  onClick: () => void;
}

export default function FolderItem({ folder, onClick }: FolderItemProps) {
  return (
    <div 
      onClick={onClick}
      className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md cursor-pointer transition-all flex flex-col items-center justify-center text-center group h-40"
    >
      <div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center mb-3 group-hover:bg-yellow-100 transition-colors">
        <svg className="w-8 h-8 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
          <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
        </svg>
      </div>
      <h3 className="font-medium text-gray-700 truncate w-full px-2" title={folder.title}>{folder.title}</h3>
      <span className="text-xs text-gray-400 mt-1">پوشه</span>
    </div>
  );
}

