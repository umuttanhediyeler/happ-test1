import React, { useState, useEffect, useRef } from 'react';
import { ViewState, User, SwipeDirection, ProjectListing, ChatSession, Message, Match, PanoPost, Connection } from './types';
import Navigation from './components/Navigation';
import TanisCard from './components/TanisCard';
import { X, Heart, Send, Sparkles, MapPin, Filter, CheckCircle2, User as UserIcon, Plus, Mail, ChevronRight, Camera, Info, MessageCircle, Briefcase, Github, Linkedin, ArrowLeft, Bell, Shield, Crown, LogOut, Loader2, AlertCircle, Edit2, Trash2, Check, Lock, Eye, EyeOff, Settings, Mic, Paperclip, Image as ImageIcon, Video, FileText, MoreVertical, Flag, Rocket, ClipboardList, Upload, Link as LinkIcon, Users, Activity, Home, BookOpen, Calendar, ShoppingBag, Search, UserPlus, LayoutDashboard, StopCircle, Play, Pause, CornerUpLeft, Zap, HelpCircle, Phone, PhoneOff, MicOff, VideoOff, PhoneIncoming, PhoneMissed, GraduationCap } from 'lucide-react';
import { generateProfessionalMessage, generateIcebreaker } from './services/geminiService';
import { supabase } from './services/supabaseClient';
import { Session } from '@supabase/supabase-js';

// --- ICONS ---
const GoogleLogo = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path fill="currentColor" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.033s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/>
  </svg>
);
const AppleLogo = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path fill="currentColor" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.62 3.57-1.62 1.57.14 2.6.95 3.19 1.77-2.6 1.48-2.25 5.51.5 6.64-.52 1.6-1.28 3.15-2.34 5.44zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </svg>
);

// --- HELPER: Upload to Supabase Storage ---
const uploadFile = async (file: File, bucket: 'avatars' | 'chat-attachments' = 'avatars'): Promise<string | null> => {
    try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from(bucket)
            .upload(filePath, file);

        if (uploadError) {
            console.error(uploadError);
            return null;
        }

        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
        return data.publicUrl;
    } catch (error) {
        console.error(error);
        return null;
    }
};

const interestsList = [
    "Kahve", "Yazılım", "Fitness", "Sanat", "Müzik", "Gezi", "Sinema", 
    "Fotoğraf", "Yemek", "Edebiyat", "Girişimcilik", "Dans", "Yoga", "Oyun"
];

const universitiesList = [
    "Farketmez", "İTÜ", "Yıldız Teknik", "Boğaziçi", "Koç", "Sabancı", "Özyeğin", "İstanbul Üni", "Marmara", "Diğer"
];

// --- VIEWS ---

const OnboardingView: React.FC = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const validatePassword = (pwd: string) => {
    const minLength = 8;
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    return pwd.length >= minLength && hasSpecial;
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: provider,
      options: { redirectTo: window.location.origin }
    });
    if (error) { setError(error.message); setLoading(false); }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true); setError(null); setMessage(null);
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/update-password' });
      if (error) setError(error.message);
      else { setMessage('Şifre sıfırlama bağlantısı gönderildi.'); setIsResetting(false); }
      setLoading(false);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    if (isRegistering) {
        if (password !== confirmPassword) { setError("Şifreler uyuşmuyor."); setLoading(false); return; }
        if (!validatePassword(password)) { setError("Şifre en az 8 karakter olmalı ve sembol içermelidir."); setLoading(false); return; }
    }
    try {
      if (isRegistering) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user && !data.session) { alert('Kayıt başarılı! E-postanızı onaylayın.'); setIsRegistering(false); }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      if (err.message.includes('Invalid login credentials')) setError('E-posta veya şifre hatalı.');
      else setError(err.message || 'Bir hata oluştu.');
    } finally { setLoading(false); }
  };

  if (isResetting) {
      return (
        <div className="flex flex-col h-full bg-white p-8 justify-center items-center text-center">
            <h2 className="text-2xl font-bold mb-2">Şifremi Unuttum</h2>
            <form onSubmit={handleResetPassword} className="w-full max-w-xs space-y-4">
                <input type="email" placeholder="E-posta" className="w-full p-4 bg-gray-50 border rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <button type="submit" disabled={loading} className="w-full py-4 bg-black text-white font-bold rounded-xl">{loading ? <Loader2 className="animate-spin mx-auto" /> : 'Gönder'}</button>
            </form>
            <button onClick={() => setIsResetting(false)} className="mt-6 text-sm text-gray-500">Giriş'e Dön</button>
        </div>
      );
  }

  return (
    <div className="flex flex-col h-full bg-white p-8 justify-center items-center text-center overflow-y-auto relative text-gray-900">
      <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mb-6 shadow-xl shrink-0"><h1 className="text-white text-2xl font-bold tracking-tighter">HELLO</h1></div>
      <h2 className="text-2xl font-bold mb-2">{isRegistering ? 'Kampüse Merhaba De' : 'Hoşgeldin'}</h2>
      <p className="text-gray-500 mb-8 text-sm">{isRegistering ? 'Üniversitelilerin buluşma noktası.' : 'Giriş yap ve devam et.'}</p>
      {message && <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs rounded-xl">{message}</div>}
      {error && <div className="w-full max-w-xs mb-4 p-3 bg-red-50 text-red-600 text-xs rounded-xl flex items-center gap-2 text-left"><AlertCircle size={16} />{error}</div>}
      <form onSubmit={handleAuth} className="w-full max-w-xs space-y-4">
        <input type="email" placeholder="E-posta Adresi" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 text-black" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <div className="relative"><input type={showPassword ? "text" : "password"} placeholder="Şifre" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 text-black" value={password} onChange={(e) => setPassword(e.target.value)} required /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        {isRegistering && <div className="relative"><input type="password" placeholder="Şifre Tekrar" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 text-black" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required /></div>}
        <button type="submit" disabled={loading} className="w-full py-4 bg-black text-white font-bold rounded-xl flex items-center justify-center">{loading ? <Loader2 className="animate-spin" /> : (isRegistering ? 'Kayıt Ol' : 'Giriş Yap')}</button>
      </form>
      {!isRegistering && <button type="button" onClick={() => setIsResetting(true)} className="text-xs text-gray-500 mt-2">Şifremi unuttum</button>}
      <div className="w-full max-w-xs my-6 flex items-center"><div className="flex-1 h-px bg-gray-200"></div><span className="px-3 text-xs text-gray-400">veya</span><div className="flex-1 h-px bg-gray-200"></div></div>
      <div className="w-full max-w-xs flex gap-3 mb-6"><button onClick={() => handleOAuth('google')} className="flex-1 flex items-center justify-center py-3 border border-gray-200 rounded-xl text-black"><GoogleLogo /></button><button onClick={() => handleOAuth('apple')} className="flex-1 flex items-center justify-center py-3 border border-gray-200 rounded-xl text-black"><AppleLogo /></button></div>
      <p className="text-sm text-gray-500">{isRegistering ? 'Zaten hesabın var mı?' : 'Hesabın yok mu?'}<button onClick={() => { setIsRegistering(!isRegistering); setError(null); }} className="ml-1 font-bold text-black hover:underline">{isRegistering ? 'Giriş Yap' : 'Kayıt Ol'}</button></p>
    </div>
  );
};

const CreateProfileView: React.FC<{ session: Session, onComplete: () => void }> = ({ session, onComplete }) => {
  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState(universitiesList[0]);
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    let avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random&size=200`;
    if (avatarFile) {
        const uploadedUrl = await uploadFile(avatarFile, 'avatars');
        if (uploadedUrl) avatarUrl = uploadedUrl;
    }
    const updates = { id: session.user.id, full_name: fullName, university, department, bio, interests: selectedInterests, avatar_url: avatarUrl, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('profiles').upsert(updates);
    setLoading(false);
    if (!error) onComplete(); else alert("Hata: " + error.message);
  };

  const toggleInterest = (interest: string) => {
      if (selectedInterests.includes(interest)) setSelectedInterests(selectedInterests.filter(i => i !== interest));
      else if (selectedInterests.length < 5) setSelectedInterests([...selectedInterests, interest]);
  };

  return (
    <div className="flex flex-col h-full bg-white p-6 overflow-y-auto pb-20">
      <h2 className="text-2xl font-bold mb-2">Profilini Oluştur</h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex justify-center mb-4"><label className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer overflow-hidden border border-gray-200">{avatarFile ? <img src={URL.createObjectURL(avatarFile)} className="w-full h-full object-cover" /> : <Camera className="text-gray-400" />}<input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && setAvatarFile(e.target.files[0])} /></label></div>
        <input required type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm" placeholder="Ad Soyad" />
        <div className="grid grid-cols-2 gap-4">
            <div className="relative"><select value={university} onChange={e => setUniversity(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm appearance-none">{universitiesList.map(u => <option key={u} value={u}>{u}</option>)}</select><ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-400" size={16} /></div>
            <input required type="text" value={department} onChange={e => setDepartment(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm" placeholder="Bölüm" />
        </div>
        <textarea required value={bio} onChange={e => setBio(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm h-28 resize-none" placeholder="Hakkında..." />
        <div>
            <label className="block text-xs font-bold text-gray-900 mb-3">İlgi Alanları (Max 5)</label>
            <div className="flex flex-wrap gap-2">{interestsList.map(interest => (<button key={interest} type="button" onClick={() => toggleInterest(interest)} className={`px-4 py-2 rounded-full text-xs font-bold border ${selectedInterests.includes(interest) ? 'bg-black text-white' : 'bg-white text-gray-600'}`}>{interest}</button>))}</div>
        </div>
        <button type="submit" disabled={loading} className="w-full py-4 bg-black text-white font-bold rounded-xl mt-4 flex items-center justify-center">{loading ? <Loader2 className="animate-spin" /> : 'Kaydet ve Devam Et'}</button>
      </form>
    </div>
  );
};

const CreateProfessionalProfileView: React.FC<{ session: Session, onComplete: () => void }> = ({ session, onComplete }) => {
    const [title, setTitle] = useState('');
    const [skills, setSkills] = useState('');
    const [bio, setBio] = useState('');
    const [linkedin, setLinkedin] = useState('');
    const [github, setGithub] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const updates = { id: session.user.id, professional_title: title, professional_bio: bio, has_professional_profile: true, linkedin, github, updated_at: new Date().toISOString() };
        const { error } = await supabase.from('profiles').upsert(updates);
        setLoading(false);
        if (!error) onComplete(); else alert("Hata: " + error.message);
    };

    return (
        <div className="flex flex-col h-full bg-white p-6 overflow-y-auto pb-20">
            <h2 className="text-2xl font-bold mb-2">Profesyonel Profil</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
                <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm" placeholder="Unvan / Rol" />
                <input required type="text" value={skills} onChange={e => setSkills(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm" placeholder="Yetenekler (React, Figma...)" />
                <textarea required value={bio} onChange={e => setBio(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm h-32 resize-none" placeholder="Profesyonel Özet" />
                <div className="grid grid-cols-2 gap-4">
                    <input type="text" value={linkedin} onChange={e => setLinkedin(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm" placeholder="LinkedIn" />
                    <input type="text" value={github} onChange={e => setGithub(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm" placeholder="GitHub" />
                </div>
                <button type="submit" disabled={loading} className="w-full py-4 bg-black text-white font-bold rounded-xl mt-4 flex items-center justify-center">{loading ? <Loader2 className="animate-spin" /> : 'Profili Tamamla'}</button>
            </form>
        </div>
    );
};

// --- PUBLIC PROFILE VIEW ---
const PublicProfileView: React.FC<{ 
    userId: string, 
    viewType: 'social' | 'professional',
    onBack: () => void 
}> = ({ userId, viewType, onBack }) => {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
            setProfile(data);
            setLoading(false);
        };
        fetchProfile();
    }, [userId]);

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;
    if (!profile) return <div className="p-4 text-center">Kullanıcı bulunamadı.</div>;

    const isProfessional = viewType === 'professional' && profile.has_professional_profile;

    return (
        <div className="flex flex-col h-full bg-gray-50 overflow-y-auto">
            <div className="relative">
                <div className="h-40 bg-gray-200">
                    <img src={profile.avatar_url} className="w-full h-full object-cover blur-sm opacity-50" />
                </div>
                <button onClick={onBack} className="absolute top-4 left-4 p-2 bg-white/50 backdrop-blur-md rounded-full text-black hover:bg-white transition-colors">
                    <ArrowLeft size={24} />
                </button>
            </div>
            
            <div className="px-6 pb-20 -mt-16">
                <div className="bg-white rounded-3xl p-6 shadow-sm mb-4">
                    <div className="w-24 h-24 rounded-full border-4 border-white shadow-md -mt-16 mb-4 bg-white overflow-hidden">
                        <img src={profile.avatar_url} className="w-full h-full object-cover" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">{profile.full_name}</h1>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                        {isProfessional ? (
                            <span className="flex items-center gap-1"><Briefcase size={14} /> {profile.professional_title}</span>
                        ) : (
                            <span className="flex items-center gap-1"><GraduationCap size={14} /> {profile.university} • {profile.department}</span>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-6 shadow-sm space-y-6">
                    {isProfessional ? (
                        <>
                            <div>
                                <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2 text-sm"><Briefcase size={16} className="text-blue-600" /> Profesyonel Özet</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">{profile.professional_bio}</p>
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 mb-2 text-sm">Yetenekler</h3>
                                <div className="flex flex-wrap gap-2">
                                    <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-700">{profile.professional_title}</span> 
                                </div>
                            </div>
                            <div className="flex gap-4 pt-2">
                                {profile.linkedin && <a href={`https://linkedin.com/in/${profile.linkedin}`} target="_blank" className="flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-2 rounded-lg"><Linkedin size={14}/> LinkedIn</a>}
                                {profile.github && <a href={`https://github.com/${profile.github}`} target="_blank" className="flex items-center gap-1 text-xs font-bold text-gray-800 bg-gray-100 px-3 py-2 rounded-lg"><Github size={14}/> GitHub</a>}
                            </div>
                        </>
                    ) : (
                        <>
                            <div>
                                <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2 text-sm"><UserIcon size={16} className="text-amber-500" /> Hakkında</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">{profile.bio}</p>
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 mb-2 text-sm">İlgi Alanları</h3>
                                <div className="flex flex-wrap gap-2">
                                    {profile.interests?.map((tag: string) => (
                                        <span key={tag} className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-100">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- CHAT COMPONENTS ---

const AudioMessage: React.FC<{ url: string }> = ({ url }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const togglePlay = () => { if (!audioRef.current) return; if (isPlaying) audioRef.current.pause(); else audioRef.current.play(); setIsPlaying(!isPlaying); };
    return (
        <div className="flex items-center gap-2 min-w-[120px]"><button onClick={togglePlay} className="p-2 bg-gray-200 rounded-full text-black">{isPlaying ? <Pause size={16} /> : <Play size={16} />}</button><div className="h-1 flex-1 bg-gray-300 rounded-full overflow-hidden"><div className={`h-full bg-black ${isPlaying ? 'animate-[width_2s_linear]' : 'w-0'}`}></div></div><audio ref={audioRef} src={url} onEnded={() => setIsPlaying(false)} className="hidden" /></div>
    );
};

const ChatView: React.FC<{ chat: ChatSession, currentUserAvatar: string, onBack: () => void, session: Session, refreshUnreadCount: () => void, onShowProfile: (userId: string, type: 'social' | 'professional') => void }> = ({ chat, currentUserAvatar, onBack, session, refreshUnreadCount, onShowProfile }) => {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null); 
    const [isCallActive, setIsCallActive] = useState(false);
    const [callType, setCallType] = useState<'voice' | 'video'>('voice');
    const [incomingCall, setIncomingCall] = useState<any>(null);
    const [callDuration, setCallDuration] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const peerConnection = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const callTimerRef = useRef<number | null>(null);

    const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); };

    useEffect(() => { const markRead = async () => { await supabase.from('messages').update({ is_read: true }).eq('conversation_id', chat.id).neq('sender_id', session.user.id); refreshUnreadCount(); }; markRead(); }, [chat.id]);

    useEffect(() => {
        const fetchMessages = async () => {
            const { data } = await supabase.from('messages').select('*').eq('conversation_id', chat.id).order('created_at', { ascending: true });
            if (data) { setMessages(data.map(m => ({ id: m.id, senderId: m.sender_id === session.user.id ? 'me' : m.sender_id, text: m.content, type: (m.type as any) || 'text', fileUrl: m.file_url, timestamp: new Date(m.created_at), status: 'read', isDeleted: m.is_deleted, isEdited: m.is_edited }))); scrollToBottom(); }
        };
        fetchMessages();
        const channel = supabase.channel(`chat:${chat.id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `conversation_id=eq.${chat.id}` }, () => fetchMessages()).subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [chat.id]);

    useEffect(() => {
        const channel = supabase.channel(`call:${chat.id}`);
        channel.on('broadcast', { event: 'signal' }, async (payload) => {
            const data = payload.payload;
            if (data.senderId === session.user.id) return;
            if (data.type === 'offer') setIncomingCall({ ...data });
            else if (data.type === 'answer') { if (peerConnection.current) await peerConnection.current.setRemoteDescription(new RTCSessionDescription(data.sdp)); }
            else if (data.type === 'candidate') { if (peerConnection.current && data.candidate) { try { await peerConnection.current.addIceCandidate(new RTCIceCandidate(data.candidate)); } catch (e) { console.error('Error adding candidate', e); } } }
            else if (data.type === 'end') cleanupCall();
        }).subscribe();
        return () => { supabase.removeChannel(channel); cleanupCall(); };
    }, [chat.id]);

    const sendSignal = async (type: string, data: any) => { await supabase.channel(`call:${chat.id}`).send({ type: 'broadcast', event: 'signal', payload: { type, senderId: session.user.id, ...data } }); };
    const cleanupCall = () => { if (localStreamRef.current) { localStreamRef.current.getTracks().forEach(track => track.stop()); localStreamRef.current = null; } if (peerConnection.current) { peerConnection.current.close(); peerConnection.current = null; } if (callTimerRef.current) { clearInterval(callTimerRef.current); callTimerRef.current = null; } setIsCallActive(false); setIncomingCall(null); setCallDuration(0); setRemoteStream(null); };
    
    const setupPeerConnection = async (type: 'voice' | 'video') => {
        const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        pc.onicecandidate = (event) => { if (event.candidate) sendSignal('candidate', { candidate: event.candidate }); };
        pc.ontrack = (event) => { if (event.streams && event.streams[0]) { setRemoteStream(event.streams[0]); if (remoteVideoRef.current) remoteVideoRef.current.srcObject = event.streams[0]; } };
        const stream = await navigator.mediaDevices.getUserMedia({ video: type === 'video', audio: true });
        localStreamRef.current = stream;
        if (localVideoRef.current && type === 'video') localVideoRef.current.srcObject = stream;
        stream.getTracks().forEach(track => pc.addTrack(track, stream));
        peerConnection.current = pc;
        return pc;
    };

    const startCall = async (type: 'voice' | 'video') => {
        setCallType(type); setIsCallActive(true);
        try {
            const pc = await setupPeerConnection(type);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            await sendSignal('offer', { sdp: offer, callType: type });
            callTimerRef.current = window.setInterval(() => setCallDuration(prev => prev + 1), 1000);
        } catch (err) { console.error("Error starting call:", err); cleanupCall(); alert("Kamera/Mikrofon izni gerekli."); }
    };

    const acceptCall = async () => {
        if (!incomingCall) return; const type = incomingCall.callType; setCallType(type); setIsCallActive(true); setIncomingCall(null);
        try {
            const pc = await setupPeerConnection(type);
            await pc.setRemoteDescription(new RTCSessionDescription(incomingCall.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await sendSignal('answer', { sdp: answer });
            callTimerRef.current = window.setInterval(() => setCallDuration(prev => prev + 1), 1000);
        } catch (err) { console.error("Error accepting call:", err); cleanupCall(); }
    };

    const rejectCall = () => { sendSignal('end', {}); setIncomingCall(null); };
    const endCall = () => { sendSignal('end', {}); cleanupCall(); };
    const toggleMute = () => { if (localStreamRef.current) { const track = localStreamRef.current.getAudioTracks()[0]; track.enabled = !track.enabled; setIsMuted(!track.enabled); } };
    const toggleCamera = () => { if (localStreamRef.current) { const track = localStreamRef.current.getVideoTracks()[0]; if (track) { track.enabled = !track.enabled; setIsCameraOff(!track.enabled); } } };
    const formatDuration = (seconds: number) => { const mins = Math.floor(seconds / 60); const secs = seconds % 60; return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`; };

    const handleSend = async () => { if (!input.trim() && !editingMessageId) return; if (editingMessageId) { await supabase.from('messages').update({ content: input, is_edited: true }).eq('id', editingMessageId); setEditingMessageId(null); setInput(''); } else { await supabase.from('messages').insert({ conversation_id: chat.id, sender_id: session.user.id, content: input.trim(), type: 'text' }); setInput(''); } };
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => { if (!e.target.files || e.target.files.length === 0) return; const file = e.target.files[0]; const isImage = file.type.startsWith('image/'); const url = await uploadFile(file, 'chat-attachments'); if (url) await supabase.from('messages').insert({ conversation_id: chat.id, sender_id: session.user.id, content: isImage ? 'Görüntü' : 'Dosya', type: isImage ? 'image' : 'file', file_url: url }); };
    const startRecording = async () => { try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); streamRef.current = stream; const recorder = new MediaRecorder(stream); mediaRecorderRef.current = recorder; audioChunksRef.current = []; recorder.ondataavailable = (event) => { if (event.data.size > 0) audioChunksRef.current.push(event.data); }; recorder.onstop = async () => { const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' }); const audioFile = new File([audioBlob], 'voice.webm', { type: 'audio/webm' }); const url = await uploadFile(audioFile, 'chat-attachments'); if (url) await supabase.from('messages').insert({ conversation_id: chat.id, sender_id: session.user.id, content: 'Sesli Mesaj', type: 'audio', file_url: url }); setIsRecording(false); setRecordingTime(0); }; recorder.start(); setIsRecording(true); timerRef.current = window.setInterval(() => setRecordingTime(prev => prev + 1), 1000); } catch (err) { alert("Mikrofon izni gerekli."); } };
    const stopRecording = () => { if (mediaRecorderRef.current && isRecording) { mediaRecorderRef.current.stop(); if (streamRef.current) { streamRef.current.getTracks().forEach(track => track.stop()); streamRef.current = null; } if (timerRef.current) clearInterval(timerRef.current); } };
    const handleDelete = async (msgId: string) => { await supabase.from('messages').update({ is_deleted: true, content: 'Bu mesaj silindi.' }).eq('id', msgId); setSelectedMessage(null); };
    const handleReport = async (msgId: string) => { await supabase.from('reports').insert({ reporter_id: session.user.id, message_id: msgId, reason: 'Kullanıcı şikayeti' }); alert("Mesaj bildirildi."); setSelectedMessage(null); };
    const handleEditStart = (msg: Message) => { if(msg.type !== 'text') { alert("Sadece metin düzenlenebilir."); return; } setEditingMessageId(msg.id); setInput(msg.text || ''); setSelectedMessage(null); };

    return (
        <div className="flex flex-col h-full bg-white relative">
            <div className="h-16 border-b border-gray-100 flex items-center justify-between px-4 shrink-0 bg-white z-10">
                <div className="flex items-center">
                    <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full mr-2"><ArrowLeft size={20} className="text-black" /></button>
                    <div onClick={() => onShowProfile(chat.partnerId, chat.type)} className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
                        <div className="relative w-10 h-10 rounded-full mr-3 border border-gray-100"><img src={chat.partnerAvatar || 'https://via.placeholder.com/100'} className="w-full h-full rounded-full object-cover" />{chat.type === 'professional' && <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-0.5 border-2 border-white"><Briefcase size={8} className="text-white" /></div>}</div>
                        <div><h3 className="font-bold text-black text-sm">{chat.partnerName}</h3>{chat.projectTitle && <p className="text-[10px] text-blue-600 truncate max-w-[200px]">{chat.projectTitle}</p>}</div>
                    </div>
                </div>
                <div className="flex items-center gap-1"><button onClick={() => startCall('voice')} className="p-2 hover:bg-gray-100 rounded-full text-black"><Phone size={20} className="text-black" /></button><button onClick={() => startCall('video')} className="p-2 hover:bg-gray-100 rounded-full text-black"><Video size={24} className="text-black" /></button></div>
            </div>
            {incomingCall && <div className="absolute inset-0 z-[110] bg-black/80 flex items-center justify-center animate-in fade-in zoom-in"><div className="bg-white p-6 rounded-3xl w-full max-w-sm text-center shadow-2xl m-4"><div className="w-24 h-24 mx-auto rounded-full overflow-hidden mb-4 border-4 border-gray-100 animate-pulse"><img src={chat.partnerAvatar || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" /></div><h3 className="text-xl font-bold text-gray-900">{chat.partnerName}</h3><p className="text-gray-500 mb-8">{incomingCall.callType === 'video' ? 'Görüntülü' : 'Sesli'} Arama</p><div className="flex justify-center gap-8"><button onClick={rejectCall} className="flex flex-col items-center gap-2"><div className="w-14 h-14 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg"><PhoneOff size={24} /></div><span className="text-xs font-bold text-gray-500">Reddet</span></button><button onClick={acceptCall} className="flex flex-col items-center gap-2"><div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg animate-bounce"><PhoneIncoming size={24} /></div><span className="text-xs font-bold text-gray-500">Yanıtla</span></button></div></div></div>}
            {isCallActive && <div className="absolute inset-0 z-[100] bg-gray-900 flex flex-col items-center justify-center animate-in fade-in duration-300"><div className="flex-1 flex flex-col items-center justify-center w-full relative overflow-hidden">{callType === 'video' && <video ref={remoteVideoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover" />}{callType === 'voice' && <audio ref={el => { if(el && remoteStream) el.srcObject = remoteStream }} autoPlay playsInline />}{callType === 'video' && !isCameraOff && <div className="absolute top-4 right-4 w-28 h-40 bg-black rounded-xl overflow-hidden border border-white/20 shadow-xl"><video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover mirror" style={{ transform: 'scaleX(-1)' }} /></div>}{callType === 'voice' && <div className="z-10 flex flex-col items-center"><div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/10 shadow-2xl mb-6"><img src={chat.partnerAvatar || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" /></div><h2 className="text-2xl font-bold text-white mb-2">{chat.partnerName}</h2><p className="text-white/60 text-sm">{formatDuration(callDuration)}</p></div>}</div><div className="pb-12 w-full flex items-center justify-center gap-6 z-20 bg-gradient-to-t from-black/50 to-transparent pt-10"><button onClick={toggleMute} className={`p-4 rounded-full transition-all ${isMuted ? 'bg-white text-gray-900' : 'bg-white/20 text-white backdrop-blur-md hover:bg-white/30'}`}>{isMuted ? <MicOff size={24} /> : <Mic size={24} />}</button><button onClick={endCall} className="p-5 rounded-full bg-red-500 text-white hover:bg-red-600 shadow-lg hover:scale-105 transition-transform"><PhoneOff size={32} /></button>{callType === 'video' && <button onClick={toggleCamera} className={`p-4 rounded-full transition-all ${isCameraOff ? 'bg-white text-gray-900' : 'bg-white/20 text-white backdrop-blur-md hover:bg-white/30'}`}>{isCameraOff ? <VideoOff size={24} /> : <Video size={24} />}</button>}</div></div>}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">{messages.map((msg) => (<div key={msg.id} className={`flex ${msg.senderId === 'me' ? 'justify-end' : 'justify-start'}`}><div onClick={() => !msg.isDeleted && setSelectedMessage(msg)} className={`max-w-[75%] p-3 rounded-2xl text-sm relative group cursor-pointer ${msg.senderId === 'me' ? 'bg-black text-white rounded-tr-none' : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none shadow-sm'}`}>{msg.isDeleted ? <span className="italic text-gray-400 text-xs">Bu mesaj silindi.</span> : <>{msg.type === 'text' && <p>{msg.text}</p>}{msg.type === 'image' && <img src={msg.fileUrl} className="rounded-lg max-w-full" />}{msg.type === 'audio' && <AudioMessage url={msg.fileUrl || ''} />}{msg.type === 'file' && <a href={msg.fileUrl} target="_blank" className="flex items-center gap-2 underline"><FileText size={16} />Dosya</a>}<div className={`text-[9px] mt-1 flex items-center justify-end gap-1 ${msg.senderId === 'me' ? 'text-gray-400' : 'text-gray-400'}`}>{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}{msg.isEdited && <span>(düzenlendi)</span>}</div></>}</div></div>))}<div ref={messagesEndRef} /></div>
            {selectedMessage && <div className="absolute inset-0 z-50 bg-black/20 backdrop-blur-[1px] flex items-end sm:items-center justify-center" onClick={() => setSelectedMessage(null)}><div className="bg-white w-full max-w-sm m-4 rounded-xl shadow-2xl p-2 animate-in slide-in-from-bottom" onClick={e => e.stopPropagation()}>{selectedMessage.senderId === 'me' ? <><button onClick={() => handleEditStart(selectedMessage)} className="w-full text-left p-3 hover:bg-gray-50 rounded-lg flex items-center gap-3 font-medium"><Edit2 size={18} className="text-blue-500" /> Düzenle</button><button onClick={() => handleDelete(selectedMessage.id)} className="w-full text-left p-3 hover:bg-gray-50 rounded-lg flex items-center gap-3 font-medium text-red-500"><Trash2 size={18} /> Sil</button></> : <button onClick={() => handleReport(selectedMessage.id)} className="w-full text-left p-3 hover:bg-gray-50 rounded-lg flex items-center gap-3 font-medium text-orange-500"><Flag size={18} /> Bildir</button>}</div></div>}
            <div className="p-3 border-t border-gray-100 bg-white shrink-0 safe-area-bottom">{isRecording && <div className="flex items-center justify-between bg-red-50 p-3 rounded-xl mb-2 animate-pulse"><div className="flex items-center gap-2 text-red-600 font-bold text-xs"><div className="w-2 h-2 bg-red-600 rounded-full"></div>Kaydediliyor... {recordingTime}s</div><button onClick={stopRecording} className="p-2 bg-red-600 text-white rounded-full"><StopCircle size={20} /></button></div>}<div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-full px-2">{editingMessageId ? <button onClick={() => { setEditingMessageId(null); setInput(''); }} className="p-2 text-red-500 hover:bg-gray-200 rounded-full"><X size={20} /></button> : <><input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} /><button onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors"><Paperclip size={20} /></button></>}<input className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-2 text-gray-900 placeholder:text-gray-500" placeholder={editingMessageId ? "Mesajı düzenle..." : "Bir mesaj yaz..."} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} />{input.trim() || editingMessageId ? <button onClick={handleSend} className="p-2 bg-black text-white rounded-full hover:bg-gray-800 transition-all">{editingMessageId ? <Check size={18} /> : <Send size={18} />}</button> : <button onClick={startRecording} className="p-2 text-gray-500 hover:bg-gray-200 hover:text-red-500 rounded-full transition-all"><Mic size={20} /></button>}</div></div>
        </div>
    );
};

const TanisView: React.FC<{ session: Session, onChatOpen: (chat: ChatSession) => void, unreadCount: number, openDrawerOnLoad?: boolean }> = ({ session, onChatOpen, unreadCount, openDrawerOnLoad }) => {
  const [mode, setMode] = useState<'cards' | 'shuffle'>('cards');
  const [candidates, setCandidates] = useState<User[]>([]);
  const [matches, setMatches] = useState<any[]>([]); 
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastDirection, setLastDirection] = useState<SwipeDirection>(SwipeDirection.NONE);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showMatchesDrawer, setShowMatchesDrawer] = useState(openDrawerOnLoad || false);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedUniversity, setSelectedUniversity] = useState('Farketmez');
  const [shuffleStatus, setShuffleStatus] = useState<'idle' | 'searching' | 'found'>('idle');
  const [genderFilter, setGenderFilter] = useState<'male' | 'female' | 'any'>('any');
  const [myAvatar, setMyAvatar] = useState('');
  const [foundPartner, setFoundPartner] = useState<User | null>(null);

  useEffect(() => { if (openDrawerOnLoad) setShowMatchesDrawer(true); }, [openDrawerOnLoad]);

  useEffect(() => {
    const init = async () => {
        const { data: currentUserProfile } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
        setMyAvatar(currentUserProfile?.avatar_url || '');
        const { data: myLikes } = await supabase.from('likes').select('liked_id').eq('liker_id', session.user.id);
        const likedIds = myLikes?.map(l => l.liked_id) || [];
        likedIds.push(session.user.id); 
        const { data: profiles } = await supabase.from('profiles').select('*');
        if (profiles) setCandidates(profiles.filter(p => !likedIds.includes(p.id)).map(p => ({ id: p.id, name: p.full_name, university: p.university, major: p.department, bio: p.bio, avatar: p.avatar_url, skills: [], interests: p.interests || [], gender: p.gender })));
        const { data: matchesData } = await supabase.from('matches').select('*').or(`user_a.eq.${session.user.id},user_b.eq.${session.user.id}`);
        if(matchesData) {
            const partnerIds = matchesData.map(m => m.user_a === session.user.id ? m.user_b : m.user_a);
            if (partnerIds.length > 0) {
                 const { data: partners } = await supabase.from('profiles').select('id, full_name, avatar_url').in('id', partnerIds);
                 const { data: conversations } = await supabase.from('conversations').select('id, last_message, user_a, user_b').or(`user_a.eq.${session.user.id},user_b.eq.${session.user.id}`);
                 setMatches(matchesData.map(m => {
                     const pid = m.user_a === session.user.id ? m.user_b : m.user_a;
                     const partner = partners?.find(p => p.id === pid);
                     const conv = conversations?.find(c => (c.user_a === session.user.id && c.user_b === pid) || (c.user_b === session.user.id && c.user_a === pid));
                     return { userId: pid, name: partner?.full_name || 'Kullanıcı', avatar: partner?.avatar_url, date: new Date(m.created_at), status: 'matched', lastMessage: conv?.last_message || 'Sohbete başla 👋' };
                 }));
            }
        }
        setLoading(false);
    };
    init();
    const channel = supabase.channel('matches').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches' }, () => init()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [session.user.id]);

  const currentUser = candidates[currentIndex];
  const isFinished = !loading && currentIndex >= candidates.length;

  const handleSwipe = async (direction: SwipeDirection) => {
    setLastDirection(direction);
    if (currentUser && direction === SwipeDirection.RIGHT) await supabase.from('likes').insert({ liker_id: session.user.id, liked_id: currentUser.id });
    setTimeout(() => { setCurrentIndex(prev => prev + 1); setLastDirection(SwipeDirection.NONE); setAiMessage(null); }, 300);
  };

  const handleAiIcebreaker = async () => { if(!currentUser) return; setIsGenerating(true); const msg = await generateIcebreaker(currentUser.interests?.[0] || 'Okul'); setAiMessage(msg); setIsGenerating(false); };

  const startShuffle = async () => {
      setShuffleStatus('searching'); setFoundPartner(null);
      await new Promise(resolve => setTimeout(resolve, 3000));
      try {
          const { data: existingMatches } = await supabase.from('matches').select('user_a, user_b').or(`user_a.eq.${session.user.id},user_b.eq.${session.user.id}`);
          const blockedIds = new Set([session.user.id]);
          existingMatches?.forEach(m => { blockedIds.add(m.user_a); blockedIds.add(m.user_b); });
          let query = supabase.from('profiles').select('*');
          if (genderFilter !== 'any') query = query.eq('gender', genderFilter);
          const { data: potentialMatches } = await query.not('id', 'in', Array.from(blockedIds));
          if (potentialMatches && potentialMatches.length > 0) {
              const randomPartner = potentialMatches[Math.floor(Math.random() * potentialMatches.length)];
              setFoundPartner({ id: randomPartner.id, name: randomPartner.full_name, university: randomPartner.university, major: randomPartner.department, bio: randomPartner.bio, avatar: randomPartner.avatar_url, skills: [], interests: [], gender: randomPartner.gender });
              setShuffleStatus('found');
              await supabase.from('matches').insert({ user_a: session.user.id, user_b: randomPartner.id, status: 'matched' });
              let { data: existing } = await supabase.from('conversations').select('*').or(`and(user_a.eq.${session.user.id},user_b.eq.${randomPartner.id}),and(user_a.eq.${randomPartner.id},user_b.eq.${session.user.id})`).single();
              let chatId = existing?.id;
              if(!existing) { const { data: newConv } = await supabase.from('conversations').insert({ user_a: session.user.id, user_b: randomPartner.id, type: 'social', last_message: 'Shuffle ile eşleşildi ✨' }).select().single(); chatId = newConv.id; }
              setTimeout(() => { onChatOpen({ id: chatId, partnerId: randomPartner.id, partnerName: randomPartner.full_name, partnerAvatar: randomPartner.avatar_url, type: 'social', lastMessage: 'Shuffle ile eşleşildi ✨', messages: [] }); setShuffleStatus('idle'); }, 1500);
          } else { setShuffleStatus('idle'); alert("Kriterlere uygun yeni kimse bulunamadı."); }
      } catch (err) { console.error(err); setShuffleStatus('idle'); alert("Hata oluştu."); }
  };

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin text-gray-300" /></div>;

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-hidden">
       <div className="shrink-0 px-6 py-3 flex justify-between items-center bg-white/80 backdrop-blur-md border-b border-gray-200 z-10 h-14">
        <div className="flex bg-gray-100 p-1 rounded-lg"><button onClick={() => setMode('cards')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${mode === 'cards' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}>Kartlar</button><button onClick={() => setMode('shuffle')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${mode === 'shuffle' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}><Zap size={12} className={mode === 'shuffle' ? 'text-amber-500' : ''} />Shuffle</button></div>
        <div className="flex gap-3">{mode === 'cards' && <button onClick={() => setShowFilters(true)} className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full"><Filter size={20} className="text-gray-600" /></button>}<button onClick={() => setShowMatchesDrawer(true)} className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full relative"><MessageCircle size={20} className="text-gray-600" />{unreadCount > 0 && <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white bg-red-600"></div>}</button></div>
      </div>
      <div className="flex-1 flex flex-col relative w-full max-w-md mx-auto min-h-0 pb-[90px]">
        {mode === 'cards' && <div className="flex-1 w-full p-4 min-h-0 flex flex-col justify-center">{isFinished ? <div className="flex flex-col items-center justify-center h-full text-center"><div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4"><Heart className="text-gray-300" size={32} /></div><h3 className="text-xl font-semibold text-gray-800">Şimdilik bu kadar!</h3></div> : <div className={`w-full h-full relative shadow-2xl rounded-3xl transition-transform duration-300 transform ${lastDirection === SwipeDirection.LEFT ? '-translate-x-full rotate-[-20deg] opacity-0' : lastDirection === SwipeDirection.RIGHT ? 'translate-x-full rotate-[20deg] opacity-0' : ''}`}><TanisCard user={currentUser} /></div>}{aiMessage && <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/90 text-white p-4 rounded-xl max-w-xs z-20 text-center animate-in fade-in zoom-in shadow-2xl"><Sparkles className="w-6 h-6 text-amber-400 mx-auto mb-2" /><p className="text-sm">"{aiMessage}"</p><button onClick={() => setAiMessage(null)} className="mt-3 text-xs text-gray-400 underline">Kapat</button></div>}</div>}
        {mode === 'shuffle' && <div className="flex-1 w-full p-6 flex flex-col items-center justify-center relative">{shuffleStatus === 'searching' && <div className="flex items-center justify-center gap-6 w-full animate-in fade-in"><div className="w-20 h-20 rounded-full border-4 border-white shadow-xl overflow-hidden"><img src={myAvatar} className="w-full h-full object-cover" /></div><div className="flex flex-col items-center"><div className="flex gap-1 mb-2"><span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span><span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span><span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce"></span></div><span className="text-xs font-bold text-amber-500">Aranıyor...</span></div><div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 shadow-xl flex items-center justify-center animate-pulse"><HelpCircle className="text-white w-10 h-10" /></div></div>}{shuffleStatus === 'found' && foundPartner && <div className="flex flex-col items-center justify-center gap-6 w-full animate-in zoom-in"><div className="relative"><div className="w-32 h-32 rounded-full border-4 border-white shadow-2xl overflow-hidden"><img src={foundPartner.avatar} className="w-full h-full object-cover" /></div><div className="absolute bottom-2 right-2 w-8 h-8 bg-green-500 rounded-full border-2 border-white flex items-center justify-center text-white"><Check size={16} /></div></div><div className="text-center"><h3 className="text-2xl font-bold">{foundPartner.name}</h3><p className="text-sm text-gray-500">{foundPartner.university}</p><span className="inline-block mt-4 px-4 py-2 bg-green-100 text-green-700 font-bold rounded-full text-sm animate-pulse">Eşleşme Başarılı!</span></div></div>}{shuffleStatus === 'idle' && <div className="flex flex-col items-center text-center w-full max-w-xs space-y-8 animate-in slide-in-from-bottom"><div className="relative"><div className="w-24 h-24 bg-gradient-to-tr from-amber-300 to-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-orange-200"><Zap className="text-white w-10 h-10 fill-current" /></div><div className="absolute -top-2 -right-2 bg-white px-3 py-1 rounded-full text-[10px] font-bold shadow-md border border-gray-100 transform rotate-12">HEYECANLI</div></div><div><h2 className="text-2xl font-bold text-gray-900 mb-2">Shuffle Modu</h2><p className="text-gray-500 text-sm">Şansına güven ve kampüsteki rastgele biriyle anında eşleş!</p></div><div className="w-full bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"><label className="text-xs font-bold text-gray-400 uppercase mb-3 block text-left">Kimi arıyorsun?</label><div className="flex gap-2"><button onClick={() => setGenderFilter('female')} className={`flex-1 py-3 rounded-xl text-sm font-bold border-2 transition-all ${genderFilter === 'female' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-transparent bg-gray-50 text-gray-500'}`}>Kadın</button><button onClick={() => setGenderFilter('male')} className={`flex-1 py-3 rounded-xl text-sm font-bold border-2 transition-all ${genderFilter === 'male' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-transparent bg-gray-50 text-gray-500'}`}>Erkek</button><button onClick={() => setGenderFilter('any')} className={`flex-1 py-3 rounded-xl text-sm font-bold border-2 transition-all ${genderFilter === 'any' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-transparent bg-gray-50 text-gray-500'}`}>Farketmez</button></div></div><button onClick={startShuffle} className="w-full py-4 bg-gradient-to-r from-amber-400 to-orange-600 text-white font-bold rounded-2xl shadow-lg hover:scale-105 transition-transform flex items-center justify-center gap-2"><Zap size={20} fill="currentColor" />Hadi Başla</button></div>}</div>}
        {mode === 'cards' && !isFinished && <div className="shrink-0 h-20 flex justify-center items-center gap-8 pb-4"><button onClick={() => handleSwipe(SwipeDirection.LEFT)} className="w-14 h-14 bg-white rounded-full shadow-lg border border-red-100 flex items-center justify-center text-red-500 hover:bg-red-50 hover:scale-110 transition-all"><X size={28} /></button><button onClick={handleAiIcebreaker} disabled={isGenerating} className="flex flex-col items-center justify-center w-12 h-12 bg-gray-50 rounded-full text-gray-400 hover:text-amber-500 transition-colors"><Sparkles size={20} className={isGenerating ? 'animate-pulse text-amber-500' : ''} /></button><button onClick={() => handleSwipe(SwipeDirection.RIGHT)} className="w-14 h-14 bg-white rounded-full shadow-lg border border-green-100 flex items-center justify-center text-green-500 hover:scale-110 transition-all"><Heart size={28} fill="currentColor" /></button></div>}
      </div>
      {showMatchesDrawer && <div className="absolute inset-0 z-50 bg-white flex flex-col animate-in slide-in-from-right"><div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white"><h2 className="text-lg font-bold">Eşleşmeler</h2><button onClick={() => setShowMatchesDrawer(false)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button></div><div className="flex-1 overflow-y-auto p-4">{matches.length === 0 ? <div className="text-center py-10 text-gray-400 text-sm">Henüz kimseyle eşleşmedin.</div> : <div className="space-y-2">{matches.map(m => (<button key={m.userId} onClick={async () => { setShowMatchesDrawer(false); const { data: conv } = await supabase.from('conversations').select('*').or(`and(user_a.eq.${session.user.id},user_b.eq.${m.userId}),and(user_a.eq.${m.userId},user_b.eq.${session.user.id})`).single(); if (conv) onChatOpen({ id: conv.id, partnerId: m.userId, partnerName: m.name, partnerAvatar: m.avatar, type: 'social', lastMessage: conv.last_message || 'Sohbet Başladı', messages: [] }); }} className="w-full flex items-center p-3 bg-white hover:bg-gray-50 rounded-xl border border-gray-100 transition-colors"><div className="w-12 h-12 rounded-full mr-3 relative bg-gray-100 overflow-hidden"><img src={m.avatar || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" /></div><div className="text-left w-full"><div className="flex justify-between items-center w-full"><h4 className="font-bold text-gray-900 text-sm">{m.name} ile eşleşildi</h4></div><p className="text-xs text-gray-500 truncate mt-0.5">{m.lastMessage}</p></div><ChevronRight size={16} className="ml-auto text-gray-300 shrink-0" /></button>))}</div>}</div></div>}
      {showFilters && <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"><div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-6 animate-in slide-in-from-bottom"><div className="flex justify-between items-center mb-6"><h3 className="text-lg font-bold">Filtrele</h3><button onClick={() => setShowFilters(false)}><X className="text-gray-400" /></button></div><div className="space-y-4"><div><label className="text-xs font-bold text-gray-500 mb-2 block">Üniversite</label><div className="flex flex-wrap gap-2">{universitiesList.map(uni => (<button key={uni} onClick={() => setSelectedUniversity(uni)} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${selectedUniversity === uni ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200'}`}>{uni}</button>))}</div></div><button onClick={() => setShowFilters(false)} className="w-full bg-black text-white py-4 rounded-xl font-bold mt-2">Uygula</button></div></div></div>}
    </div>
  );
};

const GelisimView: React.FC<{ 
    session: Session, 
    onAddApplication: (chat: ChatSession) => void,
    onChatOpen: (chat: ChatSession) => void,
    connectionRequests: any[] 
}> = ({ session, onAddApplication, onChatOpen, connectionRequests }) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'applications' | 'my_ads'>('feed');
  const [projects, setProjects] = useState<ProjectListing[]>([]);
  const [applications, setApplications] = useState<ChatSession[]>([]);
  const [applyingTo, setApplyingTo] = useState<string | null>(null);
  const [draftMessage, setDraftMessage] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);
  const [showConnections, setShowConnections] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [isPosting, setIsPosting] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postRole, setPostRole] = useState('');

  useEffect(() => {
      const fetchProjects = async () => { const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false }); if(data) setProjects(data.map(p => ({ id: p.id, title: p.title, description: p.description, ownerName: p.owner_name, ownerId: p.owner_id, lookingFor: p.looking_for || [], tags: p.tags || [], postedDate: new Date(p.created_at).toLocaleDateString() }))); };
      const fetchApplications = async () => { const { data } = await supabase.from('conversations').select('*').eq('type', 'professional').or(`user_a.eq.${session.user.id},user_b.eq.${session.user.id}`); if(data) setApplications(data.map(c => ({ id: c.id, partnerId: c.user_a === session.user.id ? c.user_b : c.user_a, partnerName: 'Project Owner', type: 'professional', lastMessage: c.last_message || '', messages: [] }))); };
      fetchProjects(); fetchApplications();
  }, [session.user.id]);
  
  const myProjects = projects.filter(p => p.ownerId === session.user.id);
  const handleDraft = async (projectTitle: string) => { setIsDrafting(true); const msg = await generateProfessionalMessage(projectTitle, ['Takım Çalışması', 'İletişim']); setDraftMessage(msg); setIsDrafting(false); };
  const handleApply = async () => {
      const project = projects.find(p => p.id === applyingTo); if(!project) return;
      const { data: conv } = await supabase.from('conversations').insert({ user_a: session.user.id, user_b: project.ownerId, type: 'professional', last_message: draftMessage }).select().single();
      if(conv) { await supabase.from('messages').insert({ conversation_id: conv.id, sender_id: session.user.id, content: draftMessage }); setApplyingTo(null); setDraftMessage(''); setActiveTab('applications'); alert("Başvurun iletildi!"); }
  };
  const handlePostSubmit = async (e: React.FormEvent) => {
      e.preventDefault(); const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', session.user.id).single();
      const { error } = await supabase.from('projects').insert({ owner_id: session.user.id, owner_name: profile?.full_name || 'Gizli', title: postTitle, description: postDescription, looking_for: [postRole], tags: ['Yeni'] });
      if(!error) { setIsPosting(false); setPostTitle(''); setPostDescription(''); setActiveTab('my_ads'); alert("Proje yayınlandı!"); }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-hidden relative">
      <div className="shrink-0 px-6 py-4 bg-white border-b border-gray-100 flex items-center justify-between z-10"><h1 className="text-2xl font-bold tracking-tight text-gray-900">Gelişim</h1><div className="flex gap-2"><button onClick={() => setShowConnections(true)} className="bg-white border border-gray-200 text-gray-600 p-2 rounded-full flex items-center gap-2 pr-4 pl-3 shadow-sm hover:bg-gray-50 relative"><LinkIcon size={16} />{connectionRequests.length > 0 && <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border border-white"></div>}<span className="text-xs font-bold hidden sm:inline">Ağım</span></button><button onClick={() => setIsPosting(true)} className="bg-black text-white p-2 rounded-full flex items-center gap-1 pr-4 pl-3 shadow-md hover:bg-gray-800"><Plus size={18} className="text-white" /><span className="text-xs font-bold">Girişimi Başlat</span></button></div></div>
      <div className="flex p-2 mx-4 mt-2 bg-white rounded-xl border border-gray-100 shrink-0"><button onClick={() => setActiveTab('feed')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'feed' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>Yayınlar</button><button onClick={() => setActiveTab('applications')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'applications' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>Başvurular</button><button onClick={() => setActiveTab('my_ads')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'my_ads' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>Yayınlarım</button></div>
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {activeTab === 'feed' && <div className="space-y-4">{projects.map(project => (<div key={project.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md"><div className="flex justify-between items-start mb-2"><span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{project.lookingFor[0]}</span><span className="text-xs text-gray-400">{project.postedDate}</span></div><h3 className="text-lg font-bold text-gray-900 mb-2">{project.title}</h3><p className="text-sm text-gray-600 mb-4 line-clamp-3">{project.description}</p><div className="flex flex-wrap gap-2 mb-4">{project.tags.map(tag => <span key={tag} className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">#{tag}</span>)}</div><div className="flex items-center justify-between border-t border-gray-100 pt-3"><div className="flex items-center text-sm text-gray-500 font-medium"><div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs mr-2">{project.ownerName.charAt(0)}</div>{project.ownerName}</div><button onClick={() => project.ownerId !== session.user.id && setApplyingTo(project.id)} disabled={project.ownerId === session.user.id} className={`text-sm px-4 py-2 rounded-lg font-medium transition ${project.ownerId === session.user.id ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-black text-white hover:bg-gray-800'}`}>{project.ownerId === session.user.id ? 'Senin İlanın' : 'Başvur'}</button></div></div>))}</div>}
        {activeTab === 'applications' && <div className="space-y-3">{applications.length === 0 ? <div className="text-center py-10 text-gray-400 text-sm">Henüz başvurun yok.</div> : applications.map(app => (<div key={app.id} onClick={() => onChatOpen(app)} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"><div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0"><Briefcase size={20} /></div><div className="flex-1 min-w-0"><h4 className="font-bold text-gray-900 text-sm truncate">Başvuru</h4><p className="text-xs text-gray-500 truncate">Son mesaj: {app.lastMessage}</p></div><ChevronRight size={16} className="text-gray-300" /></div>))}</div>}
        {activeTab === 'my_ads' && <div className="space-y-4">{myProjects.length === 0 ? <div className="text-center py-10 text-gray-400 text-sm">Henüz ilan açmadın.</div> : myProjects.map(project => (<div key={project.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 opacity-80"><div className="flex justify-between items-start mb-2"><span className="text-xs font-semibold px-2 py-1 rounded-md bg-green-50 text-green-600">Yayında</span><span className="text-xs text-gray-400">{project.postedDate}</span></div><h3 className="text-lg font-bold text-gray-900 mb-2">{project.title}</h3><div className="flex gap-2 mt-4 pt-4 border-t border-gray-100"><button className="flex-1 py-2 bg-gray-100 rounded-lg text-xs font-bold">Düzenle</button><button className="flex-1 py-2 bg-green-50 text-green-700 rounded-lg text-xs font-bold">Tamamla</button></div></div>))}</div>}
      </div>
      {applyingTo && <div className="absolute inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"><div className="bg-white w-full max-w-md rounded-2xl p-6 animate-in slide-in-from-bottom shadow-2xl"><div className="flex justify-between items-center mb-4"><h3 className="text-lg font-bold">Başvurunu Yap</h3><button onClick={() => setApplyingTo(null)} className="p-2 hover:bg-gray-100 rounded-full"><X className="text-gray-400" /></button></div><div className="relative mb-4"><textarea className="w-full h-40 bg-white border border-gray-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-black outline-none resize-none leading-relaxed text-black" placeholder="Neden bu projeye katılmak istiyorsun?" value={draftMessage} onChange={(e) => setDraftMessage(e.target.value)} /><button onClick={() => handleDraft(projects.find(p => p.id === applyingTo)?.title || '')} className="absolute bottom-3 right-3 text-xs flex items-center bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition shadow-sm border border-blue-100" disabled={isDrafting}><Sparkles size={12} className={`mr-1 ${isDrafting ? 'animate-spin' : ''}`} />{isDrafting ? 'Yazılıyor...' : 'AI ile Yaz'}</button></div><button onClick={handleApply} className="w-full bg-black text-white py-4 rounded-xl font-bold">Gönder</button></div></div>}
      {isPosting && <div className="absolute inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"><div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom"><div className="flex justify-between items-center mb-6"><h3 className="text-xl font-bold text-gray-900">Yeni Proje Yayını</h3><button onClick={() => setIsPosting(false)} className="p-1 hover:bg-gray-100 rounded-full text-gray-500"><X /></button></div><form onSubmit={handlePostSubmit} className="space-y-4"><input type="text" placeholder="Proje Başlığı" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-black" value={postTitle} onChange={e => setPostTitle(e.target.value)} required /><input type="text" placeholder="Aranan Rol (Örn: Designer)" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-black" value={postRole} onChange={e => setPostRole(e.target.value)} required /><textarea placeholder="Detaylar..." className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 h-32 resize-none text-black" value={postDescription} onChange={e => setPostDescription(e.target.value)} required /><button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold shadow-lg">Yayını Başlat</button></form></div></div>}
      {showConnections && <div className="absolute inset-0 z-50 bg-white flex flex-col animate-in slide-in-from-right"><div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white"><h2 className="text-lg font-bold">Profesyonel Ağım</h2><button onClick={() => setShowConnections(false)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button></div><div className="flex-1 overflow-y-auto p-4">{connectionRequests.length > 0 && <div className="mb-6"><h3 className="text-xs font-bold text-gray-400 uppercase mb-3 ml-1">İstekler</h3>{connectionRequests.map((req, idx) => (<div key={idx} className="flex items-center justify-between bg-blue-50 p-3 rounded-xl mb-2"><div className="flex items-center gap-2"><div className="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold">{req.partnerName[0]}</div><div className="flex flex-col"><span className="text-sm font-bold text-gray-900">{req.partnerName}</span><span className="text-[10px] text-blue-600">Bağlantı İsteği</span></div></div><button className="bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-bold">Onayla</button></div>))}</div>}<div className="text-center text-gray-400 text-sm py-4">{connectionRequests.length === 0 ? "Henüz bağlantın veya isteğin yok." : ""}</div></div></div>}
    </div>
  );
};

const PanoView: React.FC<{ session: Session, onChatOpen: (chat: ChatSession) => void }> = ({ session, onChatOpen }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [posts, setPosts] = useState<PanoPost[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postType, setPostType] = useState('event');
  const [customTag, setCustomTag] = useState('');

  useEffect(() => { const fetchPosts = async () => { const { data } = await supabase.from('pano_posts').select('*').order('created_at', { ascending: false }); if(data) setPosts(data.map(p => ({ id: p.id, type: p.type as any, title: p.title, content: p.content, author: p.author_name || 'Anonim', author_id: p.author_id, time: new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), location: p.location }))); }; fetchPosts(); }, []);
  
  const filters = [ { id: 'all', label: 'Tümü' }, { id: 'my_posts', label: 'İlanlarım' }, { id: 'sports', label: 'Spor' }, { id: 'housing', label: 'Ev/Yurt' }, { id: 'study', label: 'Ders' }, { id: 'event', label: 'Etkinlik' }, { id: 'secondhand', label: '2. El' } ];
  const filteredPosts = activeFilter === 'all' ? posts : activeFilter === 'my_posts' ? posts.filter(p => p.author_id === session.user.id) : posts.filter(p => p.type === activeFilter);
  const getIcon = (type: string) => { switch(type) { case 'sports': return <Activity size={18} className="text-orange-500" />; case 'housing': return <Home size={18} className="text-purple-500" />; case 'study': return <BookOpen size={18} className="text-blue-500" />; case 'event': return <Calendar size={18} className="text-red-500" />; case 'secondhand': return <ShoppingBag size={18} className="text-green-500" />; default: return <Info size={18} className="text-gray-500" />; } };
  const startChat = async (post: PanoPost) => {
      if(!post.author_id) return;
      const { data: existing } = await supabase.from('conversations').select('*').or(`and(user_a.eq.${session.user.id},user_b.eq.${post.author_id}),and(user_a.eq.${post.author_id},user_b.eq.${session.user.id})`).single();
      let chatId = existing?.id;
      if (!existing) { const { data: newConv } = await supabase.from('conversations').insert({ user_a: session.user.id, user_b: post.author_id, type: 'social', last_message: `Merhaba, "${post.title}" ilanı için yazıyorum.` }).select().single(); chatId = newConv.id; }
      onChatOpen({ id: chatId, partnerId: post.author_id, partnerName: post.author, partnerAvatar: `https://ui-avatars.com/api/?name=${post.author}`, type: 'social', lastMessage: '', messages: [] });
  };
  const handlePostSubmit = async (e: React.FormEvent) => { e.preventDefault(); const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', session.user.id).single(); await supabase.from('pano_posts').insert({ author_id: session.user.id, author_name: profile?.full_name || 'Gizli', title: postTitle, content: postContent, type: postType, location: 'Kampüs' }); setIsPosting(false); setPostTitle(''); setPostContent(''); alert("İlan yayınlandı!"); };

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-hidden relative">
      <div className="shrink-0 px-6 py-4 flex justify-between items-center bg-white border-b border-gray-100 z-10"><h1 className="text-2xl font-bold tracking-tight text-gray-900">Pano</h1><button onClick={() => setIsPosting(true)} className="bg-black text-white pl-2 pr-4 py-2 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center justify-center gap-1"><Plus size={18} /><span className="text-xs font-bold">İlan Ver</span></button></div>
      <div className="py-3 px-4 flex gap-2 overflow-x-auto no-scrollbar shrink-0 bg-white/80 backdrop-blur-sm border-b border-gray-100">{filters.map(f => (<button key={f.id} onClick={() => setActiveFilter(f.id)} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors border ${activeFilter === f.id ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>{f.label}</button>))}</div>
      <div className="flex-1 overflow-y-auto p-4 pb-24"><div className="columns-1 sm:columns-2 gap-4 space-y-4">{filteredPosts.map(post => (<div key={post.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 break-inside-avoid relative hover:shadow-md transition-shadow"><div className="flex items-start justify-between mb-3"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center border border-gray-100">{getIcon(post.type)}</div><span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{filters.find(f => f.id === post.type)?.label || 'Diğer'}</span></div></div><h3 className="text-base font-bold text-gray-900 mb-2 leading-tight">{post.title}</h3><p className="text-sm text-gray-600 mb-4 leading-relaxed">{post.content}</p><div className="flex items-center justify-between pt-3 border-t border-gray-50"><div className="flex items-center gap-2"><img src={`https://ui-avatars.com/api/?name=${post.author}&background=random`} className="w-6 h-6 rounded-full border border-gray-200" /><div className="flex flex-col"><span className="text-xs font-bold text-gray-900">{post.author}</span><div className="flex items-center text-[10px] text-gray-400 mt-0.5"><MapPin size={10} className="mr-1" />{post.location || 'Kampüs'}</div></div></div>{post.author_id !== session.user.id && (<button onClick={() => startChat(post)} className="bg-black text-white px-3 py-1.5 rounded-full text-xs font-bold hover:bg-gray-800 transition-colors">Selam Ver</button>)}</div></div>))}</div><div className="h-4"></div></div>
      {isPosting && <div className="absolute inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"><div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom"><div className="flex justify-between items-center mb-6"><h3 className="text-xl font-bold text-gray-900">İlan Oluştur</h3><button onClick={() => setIsPosting(false)} className="p-1 hover:bg-gray-100 rounded-full text-gray-500"><X /></button></div><form onSubmit={handlePostSubmit} className="space-y-4"><div><label className="text-xs font-bold text-gray-500 mb-2 block">Etiket Seç</label><div className="flex gap-2 flex-wrap mb-2">{filters.filter(f => f.id !== 'all' && f.id !== 'my_posts').map(f => (<button key={f.id} type="button" onClick={() => setPostType(f.id)} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${postType === f.id ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200'}`}>{f.label}</button>))}</div><input type="text" placeholder="Veya kendi etiketini yaz..." className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-black text-sm" value={customTag} onChange={e => setCustomTag(e.target.value)} /></div><input type="text" placeholder="Başlık" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-black" value={postTitle} onChange={e => setPostTitle(e.target.value)} required /><textarea placeholder="İçerik..." className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 h-32 resize-none text-black" value={postContent} onChange={e => setPostContent(e.target.value)} required /><button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold shadow-lg">Yayınla</button></form></div></div>}
    </div>
  );
};

const ProfileView: React.FC<{ session: Session, matches: Match[], connections: Connection[], completedProjectsCount: number }> = ({ session, matches, connections, completedProjectsCount }) => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeProfile, setActiveProfile] = useState<'social' | 'professional'>('social');

  useEffect(() => { const fetchProfile = async () => { const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single(); setProfile(data); setLoading(false); }; fetchProfile(); }, [session.user.id]);
  const handleLogout = async () => { await supabase.auth.signOut(); };

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto pb-24">
       <div className="bg-white p-6 pb-8 rounded-b-3xl shadow-sm">
          <div className="flex justify-end"><button onClick={handleLogout} className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-red-50 hover:text-red-500 transition-colors"><LogOut size={20} /></button></div>
          <div className="flex flex-col items-center -mt-4"><div className="w-24 h-24 rounded-full p-1 bg-white shadow-lg relative"><img src={profile?.avatar_url || `https://ui-avatars.com/api/?name=${profile?.full_name || 'User'}`} className="w-full h-full rounded-full object-cover" />{profile?.has_professional_profile && activeProfile === 'professional' && <div className="absolute bottom-0 right-0 w-6 h-6 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center text-white" title="Profesyonel Profil Aktif"><Briefcase size={12} /></div>}{activeProfile === 'social' && <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center text-white"><Heart size={12} fill="currentColor" /></div>}</div><h2 className="text-xl font-bold mt-4 text-gray-900">{profile?.full_name}</h2><p className="text-sm text-gray-500">{activeProfile === 'social' ? `${profile?.university} • ${profile?.department}` : (profile?.professional_title || 'Ünvan Yok')}</p><div className="flex mt-6 w-full max-w-xs bg-gray-100 p-1.5 rounded-2xl"><button onClick={() => setActiveProfile('social')} className={`flex-1 py-2.5 text-center text-xs font-bold rounded-xl transition-all ${activeProfile === 'social' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'}`}>Tanış Profil</button><button onClick={() => setActiveProfile('professional')} className={`flex-1 py-2.5 text-center text-xs font-bold rounded-xl transition-all ${activeProfile === 'professional' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'}`}>Gelişim Profil</button></div><div className="flex gap-4 mt-6 w-full max-w-xs">{activeProfile === 'social' ? <div className="flex-1 bg-gray-50 p-3 rounded-2xl text-center border border-gray-100"><span className="block text-lg font-bold text-gray-900">{matches.length}</span><span className="text-xs text-gray-500">Eşleşme</span></div> : <><div className="flex-1 bg-gray-50 p-3 rounded-2xl text-center border border-gray-100"><span className="block text-lg font-bold text-gray-900">{connections.length}</span><span className="text-xs text-gray-500">Bağlantı</span></div><div className="flex-1 bg-gray-50 p-3 rounded-2xl text-center border border-gray-100"><span className="block text-lg font-bold text-gray-900">{completedProjectsCount}</span><span className="text-xs text-gray-500">Proje</span></div></>}</div></div>
       </div>
       <div className="p-6 space-y-4">
           {activeProfile === 'social' ? <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in"><h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><UserIcon size={18} className="text-blue-500" />Hakkımda</h3><p className="text-sm text-gray-600 leading-relaxed">{profile?.bio || "Henüz bir biyografi eklenmemiş."}</p><div className="flex flex-wrap gap-2 mt-4">{profile?.interests?.map((tag: string, i: number) => <span key={i} className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">{tag}</span>)}</div></div> : <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in"><h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><Briefcase size={18} className="text-purple-500" />Profesyonel Özet</h3>{profile?.has_professional_profile ? <><p className="text-sm font-semibold text-gray-800 mb-1">{profile?.professional_title}</p><p className="text-sm text-gray-600 leading-relaxed">{profile?.professional_bio || "Özet eklenmemiş."}</p>{profile?.linkedin && <a href={`https://linkedin.com/in/${profile.linkedin}`} target="_blank" className="flex items-center gap-2 mt-3 text-xs text-blue-700 hover:underline"><Linkedin size={14} /> linkedin.com/in/{profile.linkedin}</a>}{profile?.github && <a href={`https://github.com/${profile.github}`} target="_blank" className="flex items-center gap-2 mt-1 text-xs text-gray-800 hover:underline"><Github size={14} /> github.com/{profile.github}</a>}</> : <div className="text-center py-4"><p className="text-sm text-gray-500 mb-2">Profesyonel profilin henüz aktif değil.</p><button className="text-xs bg-black text-white px-3 py-1 rounded-lg">Oluştur</button></div>}</div>}
           <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100"><button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors"><div className="flex items-center gap-3"><div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600"><Crown size={16} /></div><span className="text-sm font-bold text-gray-700">Premium'a Geç</span></div><ChevronRight size={16} className="text-gray-300" /></button><button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors"><div className="flex items-center gap-3"><div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600"><Settings size={16} /></div><span className="text-sm font-bold text-gray-700">Ayarlar</span></div><ChevronRight size={16} className="text-gray-300" /></button><button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors"><div className="flex items-center gap-3"><div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600"><Shield size={16} /></div><span className="text-sm font-bold text-gray-700">Gizlilik ve Güvenlik</span></div><ChevronRight size={16} className="text-gray-300" /></button></div>
           <div className="text-center text-xs text-gray-400 py-4">Version 1.0.3</div>
       </div>
    </div>
  );
};

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewState>('onboarding');
  const [hasProfile, setHasProfile] = useState(false);
  const [hasProfessionalProfile, setHasProfessionalProfile] = useState(false);
  const [activeChat, setActiveChat] = useState<ChatSession | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [returnToMatches, setReturnToMatches] = useState(false);
  const [viewProfileId, setViewProfileId] = useState<string | null>(null);
  const [viewProfileType, setViewProfileType] = useState<'social' | 'professional'>('social');

  useEffect(() => {
      supabase.auth.getSession().then(({ data: { session } }) => { setSession(session); if (session) checkProfile(session); else setLoading(false); });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { setSession(session); if (session) checkProfile(session); else { setHasProfile(false); setView('onboarding'); setLoading(false); } });
      return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user?.id) return;
    countUnread();
    const channel = supabase.channel('global-messages').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => { if (payload.new.sender_id !== session.user.id) setUnreadCount(prev => prev + 1); }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [session?.user?.id]);

  const countUnread = async () => { if (!session?.user?.id) return; const { count } = await supabase.from('messages').select('*', { count: 'exact', head: true }).neq('sender_id', session.user.id).eq('is_read', false); setUnreadCount(count || 0); };
  const checkProfile = async (session: Session) => { const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single(); if (data) { setHasProfile(true); setHasProfessionalProfile(!!data.has_professional_profile); setView('tanis'); } else { setHasProfile(false); setView('create-profile'); } setLoading(false); };
  const handleChatOpen = (chat: ChatSession) => { setActiveChat(chat); setReturnToMatches(false); };
  const handleViewSwitch = (newView: ViewState) => { if (newView === 'gelisim' && !hasProfessionalProfile) { alert("Gelişim sekmesini kullanmak için profesyonel profil oluşturmalısın."); setView('create-professional-profile'); } else { setView(newView); } };
  const handleShowProfile = (userId: string, type: 'social' | 'professional') => { setViewProfileId(userId); setViewProfileType(type); setView('public-profile'); };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!session) return <OnboardingView />;
  if (view === 'create-profile') return <CreateProfileView session={session} onComplete={() => { setHasProfile(true); setView('tanis'); }} />;
  if (view === 'create-professional-profile') return <CreateProfessionalProfileView session={session} onComplete={() => { setHasProfessionalProfile(true); setView('gelisim'); }} />;
  if (view === 'public-profile' && viewProfileId) return <PublicProfileView userId={viewProfileId} viewType={viewProfileType} onBack={() => { setView('chat'); if (activeChat) return; setViewProfileId(null); }} />;
  if (activeChat) return <ChatView chat={activeChat} currentUserAvatar={''} onBack={() => { setActiveChat(null); setReturnToMatches(true); }} session={session} refreshUnreadCount={countUnread} onShowProfile={handleShowProfile} />;

  const renderView = () => {
      switch(view) {
          case 'tanis': return <TanisView session={session} onChatOpen={handleChatOpen} unreadCount={unreadCount} openDrawerOnLoad={returnToMatches} />;
          case 'gelisim': return <GelisimView session={session} onAddApplication={() => {}} onChatOpen={handleChatOpen} connectionRequests={[]} />;
          case 'pano': return <PanoView session={session} onChatOpen={handleChatOpen} />;
          case 'profile': return <ProfileView session={session} matches={[]} connections={[]} completedProjectsCount={0} />;
          default: return <TanisView session={session} onChatOpen={handleChatOpen} unreadCount={unreadCount} openDrawerOnLoad={returnToMatches} />;
      }
  };

  return <div className="h-[100dvh] w-full bg-gray-50 flex flex-col overflow-hidden font-sans text-gray-900"><main className="flex-1 overflow-hidden relative max-w-md mx-auto w-full bg-white shadow-2xl h-full">{renderView()}<Navigation currentView={view} setView={handleViewSwitch} /></main></div>;
}

export default App;