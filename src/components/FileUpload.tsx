import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, Check, AlertCircle } from 'lucide-react';
import { validateFile, formatFileSize } from '@/utils/fileValidation';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  error: string | null;
  onError: (error: string | null) => void;
}

export const FileUpload = ({ file, onFileChange, error, onError }: FileUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((selectedFile: File) => {
    const validation = validateFile(selectedFile);
    
    if (!validation.isValid) {
      onError(validation.error);
      onFileChange(null);
      return;
    }
    
    onError(null);
    onFileChange(selectedFile);
    setUploadSuccess(true);
    setTimeout(() => setUploadSuccess(false), 2000);
  }, [onFileChange, onError]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  }, [handleFile]);

  const handleRemove = useCallback(() => {
    onFileChange(null);
    onError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, [onFileChange, onError]);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">
        Resume Upload
      </label>
      
      <motion.div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !file && inputRef.current?.click()}
        className={cn(
          'upload-zone relative rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-300',
          isDragging && 'dragging border-primary bg-primary/5',
          file && !error && 'border-success bg-success/5',
          error && 'border-destructive bg-destructive/5',
          !file && !isDragging && !error && 'border-border hover:border-primary/50 hover:bg-primary/5'
        )}
        whileHover={!file ? { scale: 1.01 } : {}}
        whileTap={!file ? { scale: 0.99 } : {}}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={handleInputChange}
          className="hidden"
        />
        
        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.div
                className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center',
                  isDragging ? 'bg-primary/20' : 'bg-muted'
                )}
                animate={isDragging ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5, repeat: isDragging ? Infinity : 0 }}
              >
                <Upload className={cn(
                  'w-8 h-8 transition-colors',
                  isDragging ? 'text-primary' : 'text-muted-foreground'
                )} />
              </motion.div>
              <div>
                <p className="font-medium text-foreground">
                  {isDragging ? 'Drop your resume here' : 'Upload Resume'}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  PDF or DOCX only, max 5MB
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Drag & drop or click to browse
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="file"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <motion.div
                  className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center"
                  initial={{ rotate: -10 }}
                  animate={{ rotate: 0 }}
                >
                  <FileText className="w-6 h-6 text-white" />
                </motion.div>
                <div className="text-left">
                  <p className="font-medium text-foreground truncate max-w-[200px] md:max-w-[300px]">
                    {file.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <AnimatePresence>
                  {uploadSuccess && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                      className="w-8 h-8 rounded-full bg-success flex items-center justify-center"
                    >
                      <Check className="w-4 h-4 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove();
                  }}
                  className="w-8 h-8 rounded-full bg-muted hover:bg-destructive/10 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      
      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="flex items-center gap-2 text-destructive text-sm shake"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FileUpload;
