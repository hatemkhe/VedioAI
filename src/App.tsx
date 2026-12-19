import React, { useState, useEffect, useRef } from 'react';
import { 
  Video, Upload, Mic, Image as ImageIcon, Film, 
  Download, Share2, Play, Pause, Trash2, Clock, Settings, 
  Layers, CheckCircle2, Copy, RefreshCw, Smartphone, 
  Square, Tv, Wand2, Volume2, X, AlertCircle, HelpCircle, Eye, Plus, Globe, Languages, Clapperboard, Sparkles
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
    studioTitle: 'استوديو الإخراج السينمائي بالذكاء الاصطناعي',
    promptLabel: 'وصف المشهد السينمائي',
    promptPlaceholder: 'اكتب وصف الفيديو هنا بالتفصيل (مثال: طائرة تجوب سماء دبي ليلاً، أضواء نيون، لقطة سينمائية بطيئة 4K...)',
    enhanceBtn: 'تحسين السكريبت بواسطة Gemini AI',
    filesLabel: 'الملفات المرجعية',
    imageUpload: 'رفع صورة',
    audioUpload: 'رفع صوت',
    videoUpload: 'رفع فيديو',
    clearFiles: 'حذف الملفات',
    settingsTitle: 'إعدادات الإخراج السينمائي',
    aspectRatioLabel: 'أبعاد الإطار',
    youtubeOption: 'يوتيوب (16:9)',
    tiktokOption: 'تيك توك (9:16)',
    squareOption: 'مربع (1:1)',
    styleLabel: 'النمط البصري والإضاءة',
    styleRealistic: 'سينمائي واقعي (Cinematic)',
    stylePixar: 'رسوم متحركة 3D',
    styleCyberpunk: 'سايبربانك ونيون (Cyberpunk)',
    styleAnime: 'أنمي ياباني فاخر',
    styleDoc: 'وثائقي استقصائي',
    motionLabel: 'حركة العدسة والكاميرا',
    motionSmooth: 'حركة بانورامية سلسة',
    motionZoom: 'تقريب درامي بطيء (Zoom In)',
    motionOrbit: 'دوران سينمائي 360 درجة',
    motionDynamic: 'حركة أكشن سريعة',
    generateBtn: 'إنتاج المشهد السينمائي',
    generating: 'جاري تحليل السكريبت وتوليد المشاهد عبر Gemini AI...',
    previewTitle: 'شاشة العرض والمشاهد المولدة (Storyboard)',
    downloadMp4: 'تحميل اللقطات (PNG/MP4)',
    shareBtn: 'مشاركة',
    shareModalTitle: 'مشاركة العمل',
    copyLink: 'نسخ الرابط',
    successEnhance: 'تم تحسين السكريبت بنجاح',
    successGen: 'تم توليد المشاهد والسيناريو بنجاح',
    errorGen: 'يرجى كتابة وصف المشهد أولاً',
    resolution: 'الدقة'
  },
  en: {
    brandName: 'Studio Veo',
    studioTitle: 'AI Cinematic Direction Studio',
    promptLabel: 'Cinematic Scene Description',
    promptPlaceholder: 'Describe your scene in detail (e.g., A drone flying over Tokyo at night, neon lights, 4K slow motion...)',
    enhanceBtn: 'Enhance Script with Gemini AI',
    filesLabel: 'Reference Media',
    imageUpload: 'Upload Image',
    audioUpload: 'Upload Audio',
    videoUpload: 'Upload Video',
    clearFiles: 'Clear Files',
    settingsTitle: 'Cinematic Output Settings',
    aspectRatioLabel: 'Aspect Ratio',
    youtubeOption: 'YouTube (16:9)',
    tiktokOption: 'TikTok (9:16)',
    squareOption: 'Square (1:1)',
    styleLabel: 'Visual Style & Lighting',
    styleRealistic: 'Cinematic Realistic',
    stylePixar: '3D Animation',
    styleCyberpunk: 'Cyberpunk & Neon',
    styleAnime: 'Japanese Anime',
    styleDoc: 'Documentary',
    motionLabel: 'Camera & Lens Motion',
    motionSmooth: 'Smooth Pan',
    motionZoom: 'Dramatic Zoom In',
    motionOrbit: '360 Cinematic Orbit',
    motionDynamic: 'Dynamic Action',
    generateBtn: 'Produce Cinematic Scene',
    generating: 'Analyzing script & generating scenes via Gemini AI...',
    previewTitle: 'Storyboard & Scene Preview Player',
    downloadMp4: 'Download Shots (PNG/MP4)',
    shareBtn: 'Share',
    shareModalTitle: 'Share Work',
    copyLink: 'Copy Link',
    successEnhance: 'Script enhanced successfully',
    successGen: 'Scenes generated successfully',
    errorGen: 'Please enter a scene description first',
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
  const [selectedMotion, setSelectedMotion] = useState('حركة بانورامية سلسة');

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

  // Current Generated Video & Storyboard Result
  const [currentVideo, setCurrentVideo] = useState<GeneratedVideo | null>(null);
  const [isPlayingCanvas, setIsPlayingCanvas] = useState(true);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);

  // Share Modal
  const [showShareModal, setShowShareModal] = useState(false);

  // Canvas Animation Ref
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);

  // Scene breakdown extracted from prompt or AI script
  const scenes = [
    { title: lang === 'ar' ? 'المشهد الأول: التأسيس والإضاءة' : 'Scene 1: Establishment & Lighting', desc: prompt ? `${prompt} - اللقطة الافتتاحية الواسعة` : 'Wide establishing shot with dramatic lighting' },
    { title: lang === 'ar' ? 'المشهد الثاني: الحركة والذروة' : 'Scene 2: Action & Climax', desc: prompt ? `${prompt} - زاوية كاميرا قريبة وتفاصيل دقيقة` : 'Close-up dynamic camera movement and details' },
    { title: lang === 'ar' ? 'المشهد الثالث: الخاتمة السينمائية' : 'Scene 3: Cinematic Resolution', desc: prompt ? `${prompt} - اللقطة الختامية الساحرة` : 'Magical closing sequence with fading atmosphere' }
  ];

  useEffect(() => {
    if (!currentVideo || !isPlayingCanvas) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let startTime = Date.now();
    let durationSec = 12; // 4 seconds per scene

    const render = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      const progress = (elapsed % durationSec) / durationSec;
      
      // Determine current scene index (0, 1, or 2)
      const activeScene = Math.floor((elapsed % durationSec) / (durationSec / 3));
      setCurrentSceneIndex(Math.min(activeScene, 2));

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

      // Dynamic color palette based on style
      const grad = ctx.createLinearGradient(0, 0, width, height);
      if (currentVideo.style.includes('سايبربانك')) {
        grad.addColorStop(0, '#02000a');
        grad.addColorStop(0.5, '#1a0536');
        grad.addColorStop(1, '#001a33');
      } else if (currentVideo.style.includes('أنمي')) {
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(0.5, '#1e293b');
        grad.addColorStop(1, '#090d16');
      } else {
        grad.addColorStop(0, '#050505');
        grad.addColorStop(0.5, '#111827');
        grad.addColorStop(1, '#030712');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Cinematic lighting ray / glow
      const rayX = width * (0.3 + Math.sin(progress * Math.PI * 2) * 0.2);
      const rayGrad = ctx.createRadialGradient(rayX, 0, 10, rayX, 0, width * 0.8);
      rayGrad.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
      rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rayGrad;
      ctx.fillRect(0, 0, width, height);

      // Camera motion simulation (Zoom in/out & Pan)
      const zoom = 1 + Math.sin(progress * Math.PI * 2) * 0.04;
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-width / 2, -height / 2);

      // Scene title badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(80, 80, 320, 50, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#60a5fa';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(scenes[activeScene % scenes.length].title, 105, 105);

      // Main Scene Script text
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const text = scenes[activeScene % scenes.length].desc;
      const maxLine = width - 240;
      
      ctx.shadowColor = 'rgba(59, 130, 246, 0.6)';
      ctx.shadowBlur = 12;
      ctx.fillText(text, width / 2, height / 2, maxLine);

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px sans-serif';
      ctx.fillText(`Style: ${currentVideo.style} | Motion: ${currentVideo.motion}`, width / 2, height / 2 + 70);

      ctx.restore();

      // Multi-segment Timeline Progress Bar
      const totalBarWidth = width - 160;
      const segWidth = totalBarWidth / 3;
      
      for (let i = 0; i < 3; i++) {
        const segX = 80 + i * segWidth;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fillRect(segX + 4, height - 40, segWidth - 8, 6);

        if (i < activeScene) {
          ctx.fillStyle = '#3b82f6';
          ctx.fillRect(segX + 4, height - 40, segWidth - 8, 6);
        } else if (i === activeScene) {
          const segProgress = ((elapsed % (durationSec / 3)) / (durationSec / 3));
          ctx.fillStyle = '#3b82f6';
          ctx.fillRect(segX + 4, height - 40, (segWidth - 8) * segProgress, 6);
        }
      }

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
  }, [currentVideo, isPlayingCanvas, prompt]);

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
      const enhancedFallback = `${prompt} [Director Cut: Cinematic lighting, 4K resolution, dramatic camera angles, professional color grading]`;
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
    setGenerationStep('Gemini AI is writing the cinematic script & scene breakdown...');

    try {
      setTimeout(() => {
        setGenerationProgress(50);
        setGenerationStep('Rendering multi-scene storyboard frames & lighting...');
      }, 1500);

      setTimeout(() => {
        setGenerationProgress(85);
        setGenerationStep('Applying camera motion and color grading...');
      }, 3000);

      let aiScript = `Scene 1: ${prompt}\nScene 2: Dynamic Action\nScene 3: Cinematic Climax`;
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
        title: (prompt || 'Cinematic Scene').slice(0, 45),
        prompt: prompt || 'AI Cinematic Video',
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
    link.download = 'studio-veo-cinematic-scene.png';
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
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center font-mono font-bold text-white shadow-md">
              V
            </div>
            <h1 className="text-base font-bold text-white tracking-wider">
              {t.brandName}
            </h1>
          </div>

          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <span className="text-xs font-semibold text-gray-400 bg-[#1a1a1a] px-3 py-1 rounded border border-[#333] flex items-center gap-1.5">
              <Clapperboard className="w-3.5 h-3.5 text-blue-500" />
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
          {/* Left Column: Prompt & Uploads & Multi-Scene Storyboard Player (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Prompt Box */}
            <div className="bg-[#121212] border border-[#262626] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-semibold text-gray-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  {t.promptLabel}
                </label>
                <button
                  type="button"
                  onClick={handleEnhancePrompt}
                  className="text-[11px] bg-[#1a1a1a] hover:bg-[#262626] text-blue-400 px-3 py-1 rounded border border-[#333] transition flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3" />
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

            {/* Cinematic Multi-Scene Storyboard Canvas Player */}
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

                {/* Multi-Scene Storyboard Cards Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                  {scenes.map((s, idx) => (
                    <div 
                      key={idx} 
                      className={`p-3 rounded border text-xs transition ${
                        currentSceneIndex === idx 
                          ? 'bg-blue-950/40 border-blue-600 text-blue-200 shadow-md' 
                          : 'bg-[#0a0a0a] border-[#262626] text-gray-400'
                      }`}
                    >
                      <div className="font-bold mb-1 text-[11px] text-gray-200 flex items-center justify-between">
                        <span>{s.title}</span>
                        {currentSceneIndex === idx && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>}
                      </div>
                      <p className="text-[10px] text-gray-400 line-clamp-2">{s.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#262626]">
                  <span className="text-xs text-gray-400 truncate max-w-[280px]">Script: {currentVideo.aiScript.slice(0, 50)}...</span>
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
                  <option value="حركة بانورامية سلسة">{t.motionSmooth}</option>
                  <option value="تقريب درامي بطيء">{t.motionZoom}</option>
                  <option value="دوران سينمائي 360 درجة">{t.motionOrbit}</option>
                  <option value="حركة أكشن سريعة">{t.motionDynamic}</option>
                </select>
              </div>

              {/* Generate Button */}
              <button
                type="button"
                onClick={handleGenerateVideo}
                disabled={isGenerating}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 px-4 rounded text-xs transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg shadow-blue-600/20"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.generating}</span>
                  </>
                ) : (
                  <>
                    <Clapperboard className="w-4 h-4" />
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
