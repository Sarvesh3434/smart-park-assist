import { useState, useRef } from 'react';
import { Upload, Camera, Scan, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface LicensePlateScannerProps {
  onPlateDetected: (plate: string) => void;
  isProcessing: boolean;
}

export const LicensePlateScanner = ({ onPlateDetected, isProcessing }: LicensePlateScannerProps) => {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [manualPlate, setManualPlate] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const simulateOCR = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      setIsScanning(true);
      // Simulate OCR processing time
      setTimeout(() => {
        // Generate a realistic Indian license plate
        const states = ['KA', 'MH', 'TN', 'DL', 'AP', 'TS', 'KL', 'GJ', 'RJ', 'UP'];
        const state = states[Math.floor(Math.random() * states.length)];
        const district = String(Math.floor(Math.random() * 90) + 10);
        const series = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + 
                      String.fromCharCode(65 + Math.floor(Math.random() * 26));
        const number = String(Math.floor(Math.random() * 9000) + 1000);
        const plate = `${state}${district}${series}${number}`;
        setIsScanning(false);
        resolve(plate);
      }, 2000);
    });
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    try {
      const plate = await simulateOCR(file);
      toast.success(`License plate detected: ${plate}`);
      onPlateDetected(plate);
    } catch (error) {
      toast.error('Failed to detect license plate');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualPlate.trim()) {
      onPlateDetected(manualPlate.toUpperCase().replace(/\s/g, ''));
      setManualPlate('');
    }
  };

  return (
    <div className="glass-card p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
          <Scan className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold">License Plate Scanner</h3>
          <p className="text-sm text-muted-foreground">Upload image or enter manually</p>
        </div>
      </div>

      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
          dragActive
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        {isScanning && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center z-10">
            <div className="relative w-24 h-16 border-2 border-primary rounded-lg overflow-hidden mb-4">
              <div className="scan-line" />
            </div>
            <p className="text-sm text-primary animate-pulse">Scanning license plate...</p>
          </div>
        )}

        {previewUrl ? (
          <div className="space-y-4">
            <img
              src={previewUrl}
              alt="Uploaded vehicle"
              className="max-h-40 mx-auto rounded-lg object-contain"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPreviewUrl(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
            >
              Upload New Image
            </Button>
          </div>
        ) : (
          <>
            <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-2">
              Drag and drop an image here, or click to select
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
            >
              <Camera className="w-4 h-4 mr-2" />
              Select Image
            </Button>
          </>
        )}
      </div>

      {/* Manual Entry */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">Or enter manually</span>
        </div>
      </div>

      <form onSubmit={handleManualSubmit} className="flex gap-3">
        <Input
          placeholder="Enter license plate (e.g., KA01AB1234)"
          value={manualPlate}
          onChange={(e) => setManualPlate(e.target.value.toUpperCase())}
          className="font-mono tracking-wider"
          disabled={isProcessing}
        />
        <Button type="submit" disabled={!manualPlate.trim() || isProcessing}>
          Submit
        </Button>
      </form>
    </div>
  );
};
