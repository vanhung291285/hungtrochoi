import React from 'react';
import { Upload, X, Trash2, Users, BrainCircuit, Music, Download, FileJson, FileType } from 'lucide-react';
import { PlayerImage } from '../types';

interface SidebarProps {
  isOpen: boolean;
  images: PlayerImage[];
  onAddImages: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (id: string) => void;
  onCreateList: () => void;
  toggleSidebar: () => void;
  onOpenQuestions: () => void;
  onUploadMusic: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportData: () => void;
  onImportData: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportHTML: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  images,
  onAddImages,
  onRemoveImage,
  onCreateList,
  toggleSidebar,
  onOpenQuestions,
  onUploadMusic,
  onExportData,
  onImportData,
  onExportHTML
}) => {
  return (
    <div 
      className={`fixed left-0 top-0 bottom-0 z-20 transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } flex flex-col`}
    >
      {/* Sidebar Container */}
      <div className="w-80 h-full bg-black/80 backdrop-blur-md border-r-2 border-yellow-500/50 flex flex-col p-4 shadow-[0_0_20px_rgba(234,179,8,0.3)]">
        
        {/* Header Actions */}
        <div className="flex flex-col gap-3 mb-4">
          <label className="cursor-pointer bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-black font-bold py-2 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all transform hover:scale-105">
            <Upload size={20} />
            <span>Chọn ảnh HS</span>
            <input 
              type="file" 
              multiple 
              accept="image/*" 
              className="hidden" 
              onChange={onAddImages}
            />
          </label>

          <button
             onClick={onOpenQuestions}
             className="bg-purple-600/80 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg border border-purple-400/50 transition-all transform hover:scale-105"
          >
            <BrainCircuit size={20} />
            <span>Cấu hình Câu hỏi / AI</span>
          </button>
        </div>

        <div className="border-t border-yellow-500/30 pt-3 mb-3 grid grid-cols-2 gap-2">
            {/* Music Upload */}
            <label className="cursor-pointer bg-blue-900/50 hover:bg-blue-800 text-blue-200 border border-blue-500/30 font-bold py-2 px-2 rounded-lg flex items-center justify-center gap-1 text-xs transition-all">
                <Music size={14} />
                <span>Nhạc nền</span>
                <input 
                    type="file" 
                    accept="audio/*" 
                    className="hidden" 
                    onChange={onUploadMusic}
                />
            </label>

            {/* Export HTML */}
             <button 
                onClick={onExportHTML}
                className="bg-orange-900/50 hover:bg-orange-800 text-orange-200 border border-orange-500/30 font-bold py-2 px-2 rounded-lg flex items-center justify-center gap-1 text-xs transition-all"
                title="Tải file HTML game offline"
            >
                <FileType size={14} />
                <span>Xuất HTML</span>
            </button>

            {/* Export Data */}
            <button 
                onClick={onExportData}
                className="bg-green-900/50 hover:bg-green-800 text-green-200 border border-green-500/30 font-bold py-2 px-2 rounded-lg flex items-center justify-center gap-1 text-xs transition-all"
                title="Lưu danh sách học sinh và câu hỏi ra file JSON"
            >
                <Download size={14} />
                <span>Lưu Bài</span>
            </button>

            {/* Import Data */}
             <label className="cursor-pointer bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600 font-bold py-2 px-2 rounded-lg flex items-center justify-center gap-2 text-xs transition-all">
                <FileJson size={14} />
                <span>Mở bài</span>
                <input 
                    type="file" 
                    accept="application/json" 
                    className="hidden" 
                    onChange={onImportData}
                />
            </label>
        </div>

        {/* Image List */}
        <h4 className="text-yellow-500/70 text-xs font-bold uppercase tracking-wider mb-2">Danh sách chờ</h4>
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
          {images.length === 0 && (
            <div className="text-yellow-500/50 text-center mt-10 italic text-sm">
              Chưa có ảnh nào được chọn.
            </div>
          )}
          {images.map((img) => (
            <div key={img.id} className="relative group bg-yellow-900/20 p-2 rounded-lg border border-yellow-500/30 flex items-center gap-3">
              <img 
                src={img.url} 
                alt="Player" 
                className="w-12 h-12 rounded-full object-cover border-2 border-yellow-500"
              />
              <span className="text-yellow-200 text-sm truncate flex-1">
                Ảnh {img.id.slice(0, 4)}
              </span>
              <button 
                onClick={() => onRemoveImage(img.id)}
                className="p-1.5 bg-red-500/20 text-red-400 rounded-full hover:bg-red-500 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-4 border-t border-yellow-500/30 flex gap-2">
           <button 
            onClick={onCreateList}
            className="flex-1 bg-yellow-900/80 hover:bg-yellow-800 text-yellow-400 border border-yellow-500 font-bold py-3 rounded-xl shadow-[0_0_10px_rgba(234,179,8,0.2)] transition-all"
          >
            Bắt đầu
          </button>
          
           <button 
            onClick={toggleSidebar}
            className="w-24 bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 rounded-xl shadow-lg transition-all"
          >
            Ẩn
          </button>
        </div>
      </div>
    </div>
  );
};