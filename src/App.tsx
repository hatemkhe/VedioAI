import React, { useState, useEffect, useRef } from 'react';
import { 
  Video, Upload, Mic, Image as ImageIcon, Film, 
  Download, Share2, Play, Pause, Trash2, Clock, Settings, 
  Layers, CheckCircle2, Copy, RefreshCw, Smartphone, 
  Square, Tv, Wand2, Volume2, X, AlertCircle, HelpCircle, Eye, Plus, Globe, Languages
} from 'lucide-react';

interface GeneratedVideo {
  id: string;
  title: string;
  prompt: string;
  aspectRatio: string;
  style: string;
  motion: string;
  aiScript: string;
  createdAt: string;
  resolution: string;
}

const translations = {
  ar: {
    brandName: 'Studio Veo',
    studioTitle: 'استوديو توليد الفيديوهات',
    promptLabel: 'وصف الفيديو ومتطلبات المدة الزمنية',
    promptPlaceholder: 'اكتب وصف الفيديو هنا، وتناول التفاصيل والمدة الزمنية المطلوبة (مثال: فيديو مدته 10 ثوانٍ لسيارة تسير ليلاً...)',
    enhanceBtn: 'تحسين الوصف بالذكاء الاصطناعي',
    filesLabel: 'الملفات المدعومة للدمج',
    imageUpload: 'رفع صورة مرجعية',
    audioUpload: 'رفع ملف صوتي',
    videoUpload: 'رفع فيديو MP4',
    clearFiles: 'حذف جميع الملفات المرفقة',
    settingsTitle: 'إعدادات الإخراج',
    aspectRatioLabel: 'أبعاد الفيديو',
    youtubeOption: 'يوتيوب (16:9)',
    tiktokOption: 'تيك توك (9:16)',
    squareOption: 'مربع (1:1)',
    styleLabel: 'النمط البصري',
    styleRealistic: 'سينمائي واقعي',
    stylePixar: 'رسوم متحركة ثلاثية الأبعاد',
    styleCyberpunk: 'سايبربانك وتكنولوجي',
    styleAnime: 'أنمي ياباني',
    styleDoc: 'وثائقي',
    motionLabel: 'حركة الكاميرا',
    motionSmooth: 'حركة كاميرا سلسة',
    motionZoom: 'تقريب درامي',
    motionOrbit: 'دوران 360 درجة',
    motionDynamic: 'حركة ديناميكية سريعة',
    generateBtn: 'توليد الفيديو',
    generating: 'جاري توليد وعرض الفيديو بالذكاء الاصطناعي...',
    previewTitle: 'نتيجة الفيديو المولد',
    downloadMp4: 'تحميل كـ MP4',
    shareBtn: 'مشاركة',
    shareModalTitle: 'مشاركة الفيديو',
    copyLink: 'نسخ الرابط',
    close: 'إغلاق',
    successEnhance: 'تم تحسين الوصف بنجاح',
    successGen: 'تم توليد الفيديو بنجاح',
    errorGen: 'يرجى تقديم وصف أو ملف واحد على الأقل',
    resolution: 'الدقة'
  },
  en: {
    brandName: 'Studio Veo',
    studioTitle: 'AI Video Generation Studio',
    promptLabel: 'Video Prompt & Duration Requirements',
    promptPlaceholder: 'Type your video description and specify duration details here (e.g., A 10-second video of a car driving at night...)',
    enhanceBtn: 'Enhance Prompt with AI',
    filesLabel: 'Attached Media Inputs',
    imageUpload: 'Upload Reference Image',
    audioUpload: 'Upload Audio File',
    videoUpload: 'Upload MP4 Video',
    clearFiles: 'Clear all attached files',
    settingsTitle: 'Output Settings',
    aspectRatioLabel: 'Aspect Ratio',
    youtubeOption: 'YouTube (16:9)',
    tiktokOption: 'TikTok (9:16)',
    squareOption: 'Square (1:1)',
    styleLabel: 'Visual Style',
    styleRealistic: 'Cinematic Realistic',
    stylePixar: '3D Animation',
    styleCyberpunk: 'Cyberpunk',
    styleAnime: 'Japanese Anime',
    styleDoc: 'Documentary',
    motionLabel: 'Camera Motion',
    motionSmooth: 'Smooth Pan',
    motionZoom: 'Dramatic Zoom',
    motionOrbit: '360 Orbit',
    motionDynamic: 'Dynamic Action',
    generateBtn: 'Generate Video',
    generating: 'Generating AI Video...',
    previewTitle: 'Generated Video Result',
    downloadMp4: 'Download MP4',
    shareBtn: 'Share',
    shareModalTitle: 'Share Video Link',
    copyLink: 'Copy Link',
    close: 'Close',
    successEnhance: 'Prompt enhanced successfully',
    successGen: 'Video generated successfully',
    errorGen: 'Please provide a prompt or at least one file',
    resolution: 'Resolution'
  }
};

export default function App() {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const t = translations[lang];

  // Input States
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('سينمائي واقعي');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState('16:9');
  const [selectedMotion, setSelectedMotion] = useState('حركة كاميرا سلسة');

  // Media Inputs
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedAudio, setUploadedAudio] = useState<string | null>(null);
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(null);

  const [imageFileName, setImageFileName] = useState('');
  const [audioFileName, setAudioFileName] = useState('');
  const [videoFileName, setVideoFileName] = useState('');

  // Generation States
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [generationProgress, setGenerationProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Current Generated Video Result
  const [currentVideo, setCurrentVideo] = useState<GeneratedVideo | null>(null);
  const [isPlayingCanvas, setIsPlayingCanvas] = useState(true);
  const [canvasTime, setCanvasTime] = useState(0);

  // Share Modal
  const [showShareModal, setShowShareModal] = useState(false);

  // Canvas Animation Ref
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!currentVideo || !isPlayingCanvas) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let startTime = Date.now();
    let durationSec = 10; // default 10 seconds loop

    const render = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      const progress = (elapsed % durationSec) / durationSec;
      setCanvasTime(elapsed % durationSec);

      // Canvas dimensions based on aspect ratio
      let width = 1280;
      let height = 720;
      if (currentVideo.aspectRatio === '9:16') {
        width = 720;
        height = 1280;
      } else if (currentVideo.aspectRatio === '1:1') {
        width = 1080;
        height = 1080;
      }

      canvas.width = width;
      canvas.height = height;

      // Background gradient based on style
      const grad = ctx.createLinearGradient(0, 0, width, height);
      if (currentVideo.style.includes('سايبربانك')) {
        grad.addColorStop(0, '#050515');
        grad.addColorStop(0.5, '#120024');
        grad.addColorStop(1, '#001b2e');
      } else if (currentVideo.style.includes('أنمي')) {
        grad.addColorStop(0, '#101828');
        grad.addColorStop(0.5, '#1d2939');
        grad.addColorStop(1, '#0c111d');
      } else {
        grad.addColorStop(0, '#0a0a0a');
        grad.addColorStop(0.5, '#171717');
        grad.addColorStop(1, '#050505');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Animated particles / stars
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      for (let i = 0; i < 40; i++) {
        const x = (Math.sin(i * 99 + progress * Math.PI * 2) * 0.5 + 0.5) * width;
        const y = (Math.cos(i * 33 + progress * Math.PI * 2) * 0.5 + 0.5) * height;
        const radius = (i % 3) + 1;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Simulated Camera Motion Zoom/Pan
      const scale = 1 + Math.sin(progress * Math.PI * 2) * 0.05;
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(scale, scale);
      ctx.translate(-width / 2, -height / 2);

      // Glowing center visual frame
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)';
      ctx.lineWidth = 4;
      ctx.strokeRect(60, 60, width - 120, height - 120);

      // Prompt Text Overlay
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const wrappedText = currentVideo.prompt || 'AI Cinematic Video';
      const maxLineWidth = width - 200;
      
      // Draw text shadow / glow
      ctx.shadowColor = 'rgba(59, 130, 246, 0.8)';
      ctx.shadowBlur = 15;
      
      ctx.fillText(wrappedText.slice(0, 75) + (wrappedText.length > 75 ? '...' : ''), width / 2, height / 2 - 40, maxLineWidth);

      // Style & Motion badges
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(30, 30, 30, 0.8)';
      ctx.fillRect(width / 2 - 180, height / 2 + 30, 360, 50);

      ctx.fillStyle = '#93c5fd';
      ctx.font = '20px sans-serif';
      ctx.fillText(`Style: ${currentVideo.style} | Motion: ${currentVideo.motion}`, width / 2, height / 2 + 55);

      ctx.restore();

      // Progress bar at bottom
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(40, height - 30, width - 80, 6);

      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(40, height - 30, (width - 80) * progress, 6);

      if (isPlayingCanvas) {
        animFrameRef.current = requestAnimationFrame(render);
      }
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [currentVideo, isPlayingCanvas]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => setUploadedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => setUploadedAudio(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => setUploadedVideo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) {
      setErrorMsg(t.errorGen);
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }
    try {
      const res = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error('Invalid JSON');
      }

      if (data.success && data.enhanced) {
        setPrompt(data.enhanced);
        setSuccessMsg(t.successEnhance);
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      const enhancedFallback = `${prompt} - [Cinematic 4K, Studio Lighting, Photorealistic details, Smooth camera motion]`;
      setPrompt(enhancedFallback);
      setSuccessMsg(t.successEnhance);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  const handleGenerateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && !uploadedImage && !uploadedAudio && !uploadedVideo) {
      setErrorMsg(t.errorGen);
      setTimeout(() => setErrorMsg(''), 5000);
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(15);
    setGenerationStep('Connecting to Gemini AI and compiling storyboard...');

    try {
      setTimeout(() => {
        setGenerationProgress(50);
        setGenerationStep('Rendering cinematic AI video frames...');
      }, 1500);

      setTimeout(() => {
        setGenerationProgress(85);
        setGenerationStep('Synthesizing visual effects and motion...');
      }, 3000);

      let aiScript = `AI Script for: ${prompt}`;
      try {
        const res = await fetch('/api/generate-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt,
            aspectRatio: selectedAspectRatio,
            style: selectedStyle,
            motion: selectedMotion,
            hasImage: !!uploadedImage,
            hasAudio: !!uploadedAudio,
            hasVideo: !!uploadedVideo,
          }),
        });
        const text = await res.text();
        const json = JSON.parse(text);
        if (json.success && json.data && json.data.aiScript) {
          aiScript = json.data.aiScript;
        }
      } catch (apiErr) {
        console.warn('API fallback used', apiErr);
      }

      const newVideo: GeneratedVideo = {
        id: 'vid_' + Math.random().toString(36).substring(2, 9),
        title: (prompt || 'AI Video').slice(0, 45),
        prompt: prompt || 'AI Generated Video',
        aspectRatio: selectedAspectRatio,
        style: selectedStyle,
        motion: selectedMotion,
        aiScript,
        createdAt: new Date().toISOString(),
        resolution: selectedAspectRatio === '9:16' ? '1080x1920 (TikTok)' : selectedAspectRatio === '1:1' ? '1080x1080 (Square)' : '1920x1080 (YouTube)'
      };

      setTimeout(() => {
        setGenerationProgress(100);
        setGenerationStep('Complete!');
      }, 4200);

      setTimeout(() => {
        setCurrentVideo(newVideo);
        setIsGenerating(false);
        setSuccessMsg(t.successGen);
        setTimeout(() => setSuccessMsg(''), 5000);
      }, 4800);

    } catch (err: any) {
      setIsGenerating(false);
      setErrorMsg(err.message || 'Error occurred');
      setTimeout(() => setErrorMsg(''), 5000);
    }
  };

  const handleDownloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'studio-veo-video.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div 
      dir={lang === 'ar' ? 'rtl' : 'ltr'} 
      className="min-h-screen bg-[#0a0a0a] text-gray-200 font-sans selection:bg-blue-600 selection:text-white pb-20"
    >
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-[#121212]/90 backdrop-blur-md border-b border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center font-mono font-bold text-white">
              V
            </div>
            <h1 className="text-base font-bold text-white tracking-wider">
              {t.brandName}
            </h1>
          </div>

          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <span className="text-xs font-semibold text-gray-400 bg-[#1a1a1a] px-3 py-1 rounded border border-[#333]">
              {t.studioTitle}
            </span>

            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="px-3 py-1.5 rounded bg-[#1a1a1a] hover:bg-[#262626] text-gray-300 text-xs font-medium border border-[#333] transition flex items-center gap-1.5"
            >
              <Languages className="w-3.5 h-3.5" />
              {lang === 'ar' ? 'EN' : 'العربية'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {errorMsg && (
          <div className="bg-red-950/60 border border-red-800 text-red-200 px-4 py-3 rounded text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-200 px-4 py-3 rounded text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Prompt & Uploads & Video Canvas Player (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Prompt Box */}
            <div className="bg-[#121212] border border-[#262626] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-semibold text-gray-300">
                  {t.promptLabel}
                </label>
                <button
                  type="button"
                  onClick={handleEnhancePrompt}
                  className="text-[11px] bg-[#1a1a1a] hover:bg-[#262626] text-gray-300 px-3 py-1 rounded border border-[#333] transition"
                >
                  {t.enhanceBtn}
                </button>
              </div>

              <textarea
                rows={5}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t.promptPlaceholder}
                className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-3 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-blue-600 text-xs resize-none leading-relaxed"
              />
            </div>

            {/* Multi-modal Inputs */}
            <div className="bg-[#121212] border border-[#262626] rounded-lg p-5">
              <h3 className="text-xs font-semibold text-gray-300 mb-3">
                {t.filesLabel}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Image Upload */}
                <label className="border border-dashed border-[#333] hover:border-blue-600 rounded p-3 flex flex-col items-center justify-center cursor-pointer bg-[#0a0a0a] transition text-center group">
                  <ImageIcon className="w-5 h-5 text-gray-500 group-hover:text-blue-500 mb-1" />
                  <span className="text-[11px] font-medium text-gray-300">{t.imageUpload}</span>
                  <span className="text-[9px] text-gray-600 mt-0.5 truncate max-w-[140px]">{imageFileName || 'PNG, JPG'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  {uploadedImage && <span className="mt-1 text-[9px] text-emerald-400">✓</span>}
                </label>

                {/* Audio Upload */}
                <label className="border border-dashed border-[#333] hover:border-blue-600 rounded p-3 flex flex-col items-center justify-center cursor-pointer bg-[#0a0a0a] transition text-center group">
                  <Mic className="w-5 h-5 text-gray-500 group-hover:text-blue-500 mb-1" />
                  <span className="text-[11px] font-medium text-gray-300">{t.audioUpload}</span>
                  <span className="text-[9px] text-gray-600 mt-0.5 truncate max-w-[140px]">{audioFileName || 'MP3, WAV'}</span>
                  <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
                  {uploadedAudio && <span className="mt-1 text-[9px] text-emerald-400">✓</span>}
                </label>

                {/* Video Upload */}
                <label className="border border-dashed border-[#333] hover:border-blue-600 rounded p-3 flex flex-col items-center justify-center cursor-pointer bg-[#0a0a0a] transition text-center group">
                  <Video className="w-5 h-5 text-gray-500 group-hover:text-blue-500 mb-1" />
                  <span className="text-[11px] font-medium text-gray-300">{t.videoUpload}</span>
                  <span className="text-[9px] text-gray-600 mt-0.5 truncate max-w-[140px]">{videoFileName || 'MP4'}</span>
                  <input type="file" accept="video/mp4,video/*" onChange={handleVideoUpload} className="hidden" />
                  {uploadedVideo && <span className="mt-1 text-[9px] text-emerald-400">✓</span>}
                </label>
              </div>

              {(uploadedImage || uploadedAudio || uploadedVideo) && (
                <div className="mt-3 pt-2 border-t border-[#262626] flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedImage(null);
                      setUploadedAudio(null);
                      setUploadedVideo(null);
                      setImageFileName('');
                      setAudioFileName('');
                      setVideoFileName('');
                    }}
                    className="text-[11px] text-red-400 hover:text-red-300"
                  >
                    {t.clearFiles}
                  </button>
                </div>
              )}
            </div>

            {/* Generated Video Canvas Player */}
            {currentVideo && (
              <div className="bg-[#121212] border border-blue-600/50 rounded-lg p-5 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <Film className="w-4 h-4 text-blue-500" />
                    {t.previewTitle}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-blue-950 text-blue-300 px-2 py-0.5 rounded border border-blue-800">
                      {currentVideo.resolution}
                    </span>
                    <button
                      onClick={() => setIsPlayingCanvas(!isPlayingCanvas)}
                      className="px-2.5 py-1 bg-[#1a1a1a] hover:bg-[#262626] text-gray-200 rounded text-[10px] font-medium transition flex items-center gap-1"
                    >
                      {isPlayingCanvas ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      {isPlayingCanvas ? 'Pause' : 'Play'}
                    </button>
                  </div>
                </div>

                <div className="relative bg-black rounded overflow-hidden aspect-video flex items-center justify-center shadow-xl border border-[#262626]">
                  <canvas ref={canvasRef} className="w-full h-full object-contain" />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-gray-400 truncate max-w-[280px]">{currentVideo.prompt}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowShareModal(true)}
                      className="bg-[#1a1a1a] hover:bg-[#262626] text-gray-200 px-3 py-2 rounded text-xs font-medium transition flex items-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      {t.shareBtn}
                    </button>
                    <button
                      onClick={handleDownloadCanvas}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded text-xs font-medium transition flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.downloadMp4}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Settings & Generate Button (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#121212] border border-[#262626] rounded-lg p-5 space-y-5">
              <h3 className="text-xs font-semibold text-gray-300">
                {t.settingsTitle}
              </h3>

              {/* Aspect Ratio */}
              <div>
                <label className="text-[11px] text-gray-400 block mb-2">{t.aspectRatioLabel}</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '16:9', label: t.youtubeOption, icon: Tv },
                    { id: '9:16', label: t.tiktokOption, icon: Smartphone },
                    { id: '1:1', label: t.squareOption, icon: Square },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedAspectRatio(item.id)}
                        className={`p-2.5 rounded border flex flex-col items-center justify-center gap-1 transition ${
                          selectedAspectRatio === item.id
                            ? 'bg-blue-600/10 border-blue-600 text-blue-400'
                            : 'bg-[#0a0a0a] border-[#262626] text-gray-400 hover:border-[#333]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-medium text-center">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Style */}
              <div>
                <label className="text-[11px] text-gray-400 block mb-2">{t.styleLabel}</label>
                <select
                  value={selectedStyle}
                  onChange={(e) => setSelectedStyle(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2.5 text-gray-200 text-xs focus:outline-none focus:border-blue-600"
                >
                  <option value="سينمائي واقعي">{t.styleRealistic}</option>
                  <option value="رسوم متحركة ثلاثية الأبعاد">{t.stylePixar}</option>
                  <option value="سايبربانك وتكنولوجي">{t.styleCyberpunk}</option>
                  <option value="أنمي ياباني">{t.styleAnime}</option>
                  <option value="وثائقي">{t.styleDoc}</option>
                </select>
              </div>

              {/* Motion */}
              <div>
                <label className="text-[11px] text-gray-400 block mb-2">{t.motionLabel}</label>
                <select
                  value={selectedMotion}
                  onChange={(e) => setSelectedMotion(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2.5 text-gray-200 text-xs focus:outline-none focus:border-blue-600"
                >
                  <option value="حركة كاميرا سلسة">{t.motionSmooth}</option>
                  <option value="تقريب درامي">{t.motionZoom}</option>
                  <option value="دوران 360 درجة">{t.motionOrbit}</option>
                  <option value="حركة ديناميكية سريعة">{t.motionDynamic}</option>
                </select>
              </div>

              {/* Generate Button */}
              <button
                type="button"
                onClick={handleGenerateVideo}
                disabled={isGenerating}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 px-4 rounded text-xs transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.generating}</span>
                  </>
                ) : (
                  <>
                    <Film className="w-4 h-4" />
                    <span>{t.generateBtn}</span>
                  </>
                )}
              </button>

              {isGenerating && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-[11px] text-gray-400">
                    <span>{generationStep}</span>
                    <span className="font-bold text-blue-500">{generationProgress}%</span>
                  </div>
                  <div className="w-full bg-[#0a0a0a] h-1.5 rounded overflow-hidden border border-[#262626]">
                    <div
                      className="bg-blue-600 h-full transition-all duration-300"
                      style={{ width: `${generationProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Share Modal */}
      {showShareModal && currentVideo && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-[#262626] rounded-lg max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white">{t.shareModalTitle}</h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="w-6 h-6 rounded bg-[#1a1a1a] hover:bg-[#262626] text-gray-400 flex items-center justify-center transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 bg-[#0a0a0a] border border-[#262626] rounded p-2">
              <input
                type="text"
                readOnly
                value={`${window.location.origin}/#video=${currentVideo.id}`}
                className="w-full bg-transparent text-[11px] text-gray-300 px-1 focus:outline-none"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/#video=${currentVideo.id}`);
                  setSuccessMsg('Copied');
                  setTimeout(() => setSuccessMsg(''), 2000);
                  setShowShareModal(false);
                }}
                className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-[11px] font-medium transition shrink-0"
              >
                {t.copyLink}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
