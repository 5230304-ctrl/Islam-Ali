import React, { useState, useRef } from 'react';
import { editAvatarImage } from '../services/geminiService';
import { Sparkles, Upload, Download, RefreshCw, Image as ImageIcon, AlertCircle } from 'lucide-react';

const MagicAvatar: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Basic validation
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size too large. Please keep it under 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Extract pure base64 and mime type
        const matches = result.match(/^data:(.+);base64,(.+)$/);
        if (matches) {
            setMimeType(matches[1]);
            setOriginalImage(matches[2]); // store pure base64 for API
            setGeneratedImage(null); // Reset generated
            setError(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!originalImage || !prompt.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const resultBase64 = await editAvatarImage(originalImage, mimeType, prompt);
      setGeneratedImage(resultBase64);
    } catch (err: any) {
      setError(err.message || "Something went wrong while creating art!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-purple-100">
        <div className="bg-purple-600 p-6 text-center text-white">
          <div className="flex justify-center mb-3">
            <div className="bg-white/20 p-3 rounded-full">
              <Sparkles className="w-8 h-8 text-yellow-300" />
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-2">ستوديو الإبداع</h2>
          <p className="text-purple-200">Creative Avatar Studio</p>
          <p className="text-sm mt-2 opacity-80">Upload a photo and tell the artist what to change!</p>
        </div>

        <div className="p-6 md:p-8">
          
          {/* Main Work Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            
            {/* Left: Input */}
            <div className="space-y-6">
               <div 
                className="relative aspect-square bg-gray-50 border-4 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center overflow-hidden cursor-pointer hover:border-purple-300 transition-colors group"
                onClick={() => fileInputRef.current?.click()}
               >
                 {originalImage ? (
                   <img 
                     src={`data:${mimeType};base64,${originalImage}`} 
                     alt="Original" 
                     className="w-full h-full object-cover"
                   />
                 ) : (
                   <div className="text-center p-6">
                     <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-200 transition-colors">
                        <Upload className="w-8 h-8 text-purple-500" />
                     </div>
                     <p className="font-bold text-gray-500">Upload Your Photo</p>
                     <p className="text-xs text-gray-400 mt-1">Click to select</p>
                   </div>
                 )}
                 <input 
                   type="file" 
                   ref={fileInputRef} 
                   onChange={handleImageUpload} 
                   accept="image/*" 
                   className="hidden" 
                 />
                 
                 {originalImage && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-white font-bold">Change Photo</p>
                    </div>
                 )}
               </div>

               <div className="space-y-3">
                 <label className="block text-sm font-bold text-gray-700">
                   كيف تريد أن تبدو؟ <span className="text-purple-500">(Arabic or English)</span>
                 </label>
                 <textarea
                   value={prompt}
                   onChange={(e) => setPrompt(e.target.value)}
                   placeholder="مثال: اجعلني أبدو كرائد فضاء، أضف قبعة ملونة، اجعل الخلفية في الغابة..."
                   className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all outline-none resize-none h-32"
                   dir="auto"
                 />
               </div>

               <button
                 onClick={handleGenerate}
                 disabled={!originalImage || !prompt || isLoading}
                 className={`
                    w-full py-4 rounded-xl font-black text-lg shadow-lg transform transition-all flex items-center justify-center gap-2
                    ${!originalImage || !prompt 
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:scale-[1.02] active:scale-[0.98] hover:shadow-purple-300/50'}
                 `}
               >
                 {isLoading ? (
                   <>
                     <RefreshCw className="w-6 h-6 animate-spin" />
                     <span>جاري التصميم... (Designing)</span>
                   </>
                 ) : (
                   <>
                     <Sparkles className="w-6 h-6" />
                     <span>أبدع الآن! (Creative Edit)</span>
                   </>
                 )}
               </button>

                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}
            </div>

            {/* Right: Output */}
            <div className="flex flex-col h-full">
                <div className="flex-1 relative aspect-square bg-gray-900 rounded-2xl overflow-hidden border-4 border-gray-200 shadow-inner flex items-center justify-center">
                    {generatedImage ? (
                        <img 
                            src={`data:image/jpeg;base64,${generatedImage}`} 
                            alt="Creative Result" 
                            className="w-full h-full object-cover animate-fade-in"
                        />
                    ) : (
                        <div className="text-center p-6 opacity-40">
                            <ImageIcon className="w-20 h-20 text-white mx-auto mb-4" />
                            <p className="text-white font-medium">Your creative picture will appear here</p>
                        </div>
                    )}
                    
                    {/* Loading Overlay */}
                    {isLoading && (
                        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-sm z-10">
                            <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-white font-bold animate-pulse">Gemini is creating...</p>
                        </div>
                    )}
                </div>

                {/* Actions */}
                {generatedImage && (
                    <div className="mt-6">
                        <a 
                            href={`data:image/jpeg;base64,${generatedImage}`} 
                            download="my-creative-avatar.jpg"
                            className="block w-full py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-center shadow-lg shadow-green-200 transition-colors flex items-center justify-center gap-2"
                        >
                            <Download className="w-5 h-5" />
                            <span>حفظ الصورة (Save Image)</span>
                        </a>
                    </div>
                )}
            </div>

          </div>
        </div>
      </div>
      
      {/* Tips Section */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
            { icon: "🎨", text: "Try artistic styles: 'Watercolor painting', 'Pixel art', 'Cartoon style'" },
            { icon: "🦸", text: "Add cool items: 'Wearing a space helmet', 'With a parrot on shoulder'" },
            { icon: "🌟", text: "Change background: 'In a beautiful forest', 'On the moon'" }
        ].map((tip, i) => (
            <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-purple-100 flex gap-3 items-center">
                <span className="text-2xl">{tip.icon}</span>
                <p className="text-xs text-gray-600 font-medium">{tip.text}</p>
            </div>
        ))}
      </div>
    </div>
  );
};

export default MagicAvatar;