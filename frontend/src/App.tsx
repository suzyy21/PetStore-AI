import { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Sparkles, 
  ShoppingBag, 
  Plus, 
  Trash2, 
  Edit, 
  MessageSquare, 
  Search, 
  ArrowRight, 
  Check, 
  AlertCircle, 
  X,
  Upload,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Pet, Order, User } from './types';

// API Adreslerimiz
const BACKEND_URL = 'http://localhost:5141';
const AI_SERVICE_URL = 'http://localhost:8000';

function App() {
  // Giriş ve Rol Durumları
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<'admin' | 'guest' | null>(null);
  const [loginTab, setLoginTab] = useState<'guest' | 'admin'>('guest');
  const [adminUsername, setAdminUsername] = useState<string>('');
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [guestUsername, setGuestUsername] = useState<string>('');
  const [guestPassword, setGuestPassword] = useState<string>('');

  // Sayfalama ve sayfa yönlendirme durumları
  const [currentPage, setCurrentPage] = useState<string>('home'); // home, favorites, orders, admin, ai-chat, detail
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null);

  // Evcil hayvan verileri ve filtreleme durumları
  const [pets, setPets] = useState<Pet[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pageSize] = useState<number>(6);

  // Arama ve Filtreleme girdileri
  const [search, setSearch] = useState<string>('');
  const [selectedSpecies, setSelectedSpecies] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('');

  // Favoriler (Yerel Hafızada - LocalStorage tutuyoruz)
  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem('petstore_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  // Yükleniyor ve hata durumları
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Sipariş (Sahiplenme) Modalı durumları
  const [showOrderModal, setShowOrderModal] = useState<boolean>(false);
  const [orderPet, setOrderPet] = useState<Pet | null>(null);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [orderSubmitting, setOrderSubmitting] = useState<boolean>(false);

  // Admin Paneli durumları
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [showPetModal, setShowPetModal] = useState<boolean>(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null); // null ise ekleme, dolu ise düzenleme
  const [petFormName, setPetFormName] = useState<string>('');
  const [petFormSpecies, setPetFormSpecies] = useState<string>('');
  const [petFormBreed, setPetFormBreed] = useState<string>('');
  const [petFormAge, setPetFormAge] = useState<string>('');
  const [petFormGender, setPetFormGender] = useState<string>('Erkek');
  const [petFormPrice, setPetFormPrice] = useState<number>(0);
  const [petFormCategoryId, setPetFormCategoryId] = useState<number>(1);
  const [petFormDescription, setPetFormDescription] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>('');
  const [aiGeneratingDesc, setAiGeneratingDesc] = useState<boolean>(false);

  // Görsele göre Tür/Cins Tahmini (AI Vision) durumları
  const [visionFile, setVisionFile] = useState<File | null>(null);
  const [visionPreview, setVisionPreview] = useState<string>('');
  const [visionAnalyzing, setVisionAnalyzing] = useState<boolean>(false);
  const [visionResult, setVisionResult] = useState<{species: string, breed: string, confidence: number} | null>(null);

  // Yapay Zeka Sohbet Asistanı durumları
  const [chatMessages, setChatMessages] = useState<Array<{sender: 'user' | 'ai', text: string, time: string, recs?: Array<{petId: number, name: string, reason: string}>}>>([
    {
      sender: 'ai',
      text: 'Merhaba! Ben Akıllı Evcil Hayvan Asistanınız. Yaşam tarzınızı, evinizi veya isteklerinizi yazın (örneğin: "Apartmanda yaşıyorum, çocuklarla anlaşan sakin bir kedi arıyorum"), size veritabanımızdaki gerçek dostlarımızdan en uygun olanları önereyim!',
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Favoriler değiştikçe LocalStorage'a kaydet
  useEffect(() => {
    localStorage.setItem('petstore_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Sohbet ekranı her güncellendiğinde en aşağıya kaydır
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Verileri Backend'den çeken ana fonksiyon
  const fetchPets = async () => {
    setLoading(true);
    setError(null);
    try {
      // Filtre ve arama parametrelerini URL'e ekliyoruz
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });

      if (search) params.append('search', search);
      if (selectedSpecies) params.append('species', selectedSpecies);
      if (selectedStatus) params.append('status', selectedStatus);
      if (sortBy) {
        params.append('sortBy', sortBy);
        params.append('isAscending', 'true');
      }

      const resp = await fetch(`${BACKEND_URL}/api/pets?${params.toString()}`);
      if (!resp.ok) throw new Error('Evcil hayvan verileri çekilemedi.');
      const data = await resp.json();
      
      setPets(data.items);
      setTotalPages(data.totalPages);
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };



  // Admin için siparişleri çeken fonksiyon
  const fetchAdminOrders = async () => {
    try {
      const resp = await fetch(`${BACKEND_URL}/api/orders`);
      if (resp.ok) {
        const data = await resp.json();
        setAdminOrders(data);
      }
    } catch (err) {
      console.error('Siparişler çekilemedi:', err);
    }
  };

  // İlk yüklemede ve filtreler değiştikçe veriyi güncelle
  useEffect(() => {
    fetchPets();
  }, [page, selectedSpecies, selectedStatus, sortBy]);



  // Admin sayfasına geçildiğinde siparişleri de çek
  useEffect(() => {
    if (currentPage === 'admin') {
      fetchAdminOrders();
    }
  }, [currentPage]);

  // Arama butonuna basılınca veya enter yapınca tetiklenir
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchPets();
  };

  // Favoriye ekleme/çıkarma işlemi (Optimistic Update - Anında Arayüzde Değişir)
  const toggleFavorite = (petId: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Kart tıklama olayını engeller
    if (favorites.includes(petId)) {
      setFavorites(favorites.filter(id => id !== petId));
    } else {
      setFavorites([...favorites, petId]);
    }
  };

  // Detay sayfasına yönlendirme
  const openPetDetail = (petId: number) => {
    setSelectedPetId(petId);
    setCurrentPage('detail');
  };

  // Sahiplenme Modalı Açılış
  const openOrderModal = (pet: Pet, e: React.MouseEvent) => {
    e.stopPropagation();
    setOrderPet(pet);
    setShowOrderModal(true);
  };

  // Sahiplenme (Sipariş) Gönderme İşlemi
  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderPet) return;

    setOrderSubmitting(true);
    try {
      const resp = await fetch(`${BACKEND_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          petId: orderPet.id,
          quantity: 1,
          customerName,
          customerEmail,
          customerPhone
        })
      });

      if (!resp.ok) {
        const errData = await resp.json();
        throw new Error(errData.message || 'Sahiplenme isteği başarısız oldu.');
      }

      // Başarılıysa confetti patlat!
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });

      // Formu temizle ve kapat
      setShowOrderModal(false);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      
      // Hayvan listesini güncelle (Durumu sahiplendirildi olacağı için)
      fetchPets();

      alert(`Tebrikler! ${orderPet.name} dostumuzu sahiplenmek için talebiniz alındı. Kısa süre içinde sizinle iletişime geçeceğiz.`);

      if (currentPage === 'detail') {
        setCurrentPage('home');
      }

    } catch (err: any) {
      alert(err.message || 'Bir hata oluştu.');
    } finally {
      setOrderSubmitting(false);
    }
  };

  // Admin: Evcil Hayvan Silme
  const handleDeletePet = async (id: number) => {
    if (!confirm('Bu evcil hayvanı silmek istediğinize emin misiniz?')) return;

    try {
      const resp = await fetch(`${BACKEND_URL}/api/pets/${id}`, {
        method: 'DELETE'
      });
      if (resp.ok) {
        alert('Evcil hayvan silindi.');
        fetchPets();
      } else {
        throw new Error('Silme işlemi başarısız.');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Admin: Sipariş Onaylama
  const handleApproveOrder = async (orderId: number) => {
    try {
      const resp = await fetch(`${BACKEND_URL}/api/orders/${orderId}/approve`, {
        method: 'POST'
      });
      if (resp.ok) {
        alert('Sahiplenme talebi onaylandı!');
        fetchAdminOrders();
        fetchPets();
      } else {
        const data = await resp.json();
        throw new Error(data.message || 'Onaylama başarısız oldu.');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Admin: Sipariş Reddetme
  const handleRejectOrder = async (orderId: number) => {
    try {
      const resp = await fetch(`${BACKEND_URL}/api/orders/${orderId}/reject`, {
        method: 'POST'
      });
      if (resp.ok) {
        alert('Sahiplenme talebi reddedildi, hayvan tekrar sahiplenmeye açıldı.');
        fetchAdminOrders();
        fetchPets();
      } else {
        const data = await resp.json();
        throw new Error(data.message || 'Reddetme başarısız oldu.');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Giriş ve Kayıt İşlemleri (Veritabanı Entegrasyonlu)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEditingAdmin = loginTab === 'admin';
    const inputUsername = isEditingAdmin ? adminUsername.trim() : guestUsername.trim();
    const inputPassword = isEditingAdmin ? adminPassword.trim() : guestPassword.trim();

    if (!inputUsername) {
      alert('Lütfen kullanıcı adı girin.');
      return;
    }

    try {
      const resp = await fetch(`${BACKEND_URL}/api/users`);
      if (!resp.ok) throw new Error('Kullanıcı listesi alınamadı.');
      const users: User[] = await resp.json();

      const foundUser = users.find(u => u.username.toLowerCase() === inputUsername.toLowerCase());

      if (isEditingAdmin) {
        if (foundUser && foundUser.role === 'Admin') {
          if (inputPassword === 'admin') {
            setIsLoggedIn(true);
            setUserRole('admin');
            setCustomerName('Admin');
            setCurrentPage('home');
          } else {
            alert('Hatalı şifre! [İpucu: admin]');
          }
        } else {
          alert('Bu kullanıcı adı sistemde Admin olarak kayıtlı değil.');
        }
      } else {
        if (foundUser) {
          if (foundUser.role === 'Admin') {
            alert('Bu hesap Yönetici hesabıdır. Lütfen Yönetici Girişi sekmesini kullanın.');
            return;
          }
          setIsLoggedIn(true);
          setUserRole('guest');
          setCustomerName(foundUser.username);
          setCurrentPage('home');
        } else {
          const confirmRegister = confirm(`"${inputUsername}" kullanıcı adı sistemde kayıtlı değil. Yeni bir hesap olarak kayıt olmak ister misiniz?`);
          if (confirmRegister) {
            await handleRegister(inputUsername);
          }
        }
      }
    } catch (err: any) {
      alert(err.message || 'Giriş işlemi sırasında bir hata oluştu.');
    }
  };

  const handleRegister = async (username: string) => {
    try {
      const newUser = {
        username: username,
        email: `${username.toLowerCase()}@petstore.com`,
        role: 'Müşteri'
      };

      const resp = await fetch(`${BACKEND_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });

      if (resp.ok) {
        const createdUser: User = await resp.json();
        alert(`Kayıt başarılı! Hoş geldin, ${createdUser.username}!`);
        setIsLoggedIn(true);
        setUserRole('guest');
        setCustomerName(createdUser.username);
        setCurrentPage('home');
      } else {
        const errData = await resp.json();
        throw new Error(errData.message || 'Kayıt işlemi başarısız.');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Admin: Yeni Ekleme veya Düzenleme Modalı Açılış
  const openPetFormModal = (pet: Pet | null = null) => {
    setEditingPet(pet);
    setSelectedFile(null);
    setFilePreview('');
    setVisionResult(null);
    setVisionPreview('');
    setVisionFile(null);

    if (pet) {
      // Düzenleme Modu
      setPetFormName(pet.name);
      setPetFormSpecies(pet.species);
      setPetFormBreed(pet.breed);
      setPetFormAge(pet.age);
      setPetFormGender(pet.gender);
      setPetFormPrice(pet.price);
      setPetFormCategoryId(pet.categoryId);
      setPetFormDescription(pet.description);
    } else {
      // Yeni Ekleme Modu
      setPetFormName('');
      setPetFormSpecies('Kedi');
      setPetFormBreed('');
      setPetFormAge('');
      setPetFormGender('Erkek');
      setPetFormPrice(0);
      setPetFormCategoryId(1);
      setPetFormDescription('');
    }
    setShowPetModal(true);
  };

  // Admin: AI Tanıtım Metni Üretici (FastAPI çağrısı)
  const generateAIDescription = async () => {
    if (!petFormSpecies || !petFormBreed || !petFormAge) {
      alert('Lütfen açıklama üretilmeden önce Tür, Cins ve Yaş alanlarını doldurun.');
      return;
    }

    setAiGeneratingDesc(true);
    try {
      const resp = await fetch(`${AI_SERVICE_URL}/generate-description`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          species: petFormSpecies,
          breed: petFormBreed,
          age: petFormAge,
          gender: petFormGender
        })
      });

      if (!resp.ok) throw new Error('AI servisine bağlanılamadı.');
      const data = await resp.json();
      setPetFormDescription(data.description);
    } catch (err: any) {
      alert('Yapay zeka açıklaması oluşturulamadı. AI Servisinin (FastAPI) açık olduğundan emin olun.');
    } finally {
      setAiGeneratingDesc(false);
    }
  };

  // Admin: Resim Dosyası Seçimi
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setFilePreview(URL.createObjectURL(file));
    }
  };

  // Admin: AI Vision Dosya Seçimi
  const handleVisionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setVisionFile(file);
      setVisionPreview(URL.createObjectURL(file));
      setVisionResult(null);
    }
  };

  // Admin: AI Vision Analiz Etme (FastAPI resim analiz çağrısı)
  const handleVisionAnalyze = async () => {
    if (!visionFile) return;

    setVisionAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('file', visionFile);

      const resp = await fetch(`${AI_SERVICE_URL}/classify-image`, {
        method: 'POST',
        body: formData
      });

      if (!resp.ok) throw new Error('Görsel analiz edilemedi.');
      const data = await resp.json();
      
      setVisionResult({
        species: data.species,
        breed: data.breed,
        confidence: data.confidence
      });

      // Otomatik olarak formdaki alanları doldur
      setPetFormSpecies(data.species);
      setPetFormBreed(data.breed);

    } catch (err: any) {
      alert('Yapay zeka görseli analiz edemedi. AI Servisinin açık ve .env dosyasının doğru yapılandırıldığından emin olun.');
    } finally {
      setVisionAnalyzing(false);
    }
  };

  // Admin: Pet Kaydetme Formu Gönderimi
  const handlePetFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const petData = {
      id: editingPet ? editingPet.id : 0,
      name: petFormName,
      species: petFormSpecies,
      breed: petFormBreed,
      age: petFormAge,
      gender: petFormGender,
      price: petFormPrice,
      status: editingPet ? editingPet.status : 'Sahiplendirilmeyi Bekliyor',
      description: petFormDescription,
      imageUrl: editingPet ? editingPet.imageUrl : '',
      categoryId: petFormCategoryId
    };

    try {
      let resp;
      if (editingPet) {
        // Düzenleme (PUT)
        resp = await fetch(`${BACKEND_URL}/api/pets/${editingPet.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(petData)
        });
      } else {
        // Yeni Ekleme (POST)
        resp = await fetch(`${BACKEND_URL}/api/pets`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(petData)
        });
      }

      if (!resp.ok) throw new Error('Kayıt işlemi başarısız.');
      const savedPet = await resp.json();

      // Eğer resim seçildiyse, resmi yükleyelim
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);

        const imgResp = await fetch(`${BACKEND_URL}/api/pets/${savedPet.id}/upload-image`, {
          method: 'POST',
          body: formData
        });

        if (!imgResp.ok) {
          alert('Evcil hayvan kaydedildi ancak resim yüklenemedi.');
        }
      }

      alert('Evcil hayvan başarıyla kaydedildi.');
      setShowPetModal(false);
      setPage(1);
      fetchPets();

    } catch (err: any) {
      alert(err.message || 'Kayıt sırasında bir hata oluştu.');
    }
  };

  // AI Chat: Kullanıcı Mesaj Gönderme (FastAPI RAG çağrısı)
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userText = chatInput.trim();
    setChatInput('');

    // Kullanıcı mesajını arayüze ekle
    setChatMessages(prev => [...prev, {
      sender: 'user',
      text: userText,
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    }]);

    setChatLoading(true);
    try {
      const resp = await fetch(`${AI_SERVICE_URL}/recommend-pet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lifestyle: userText })
      });

      if (!resp.ok) throw new Error('AI servisi yanıt vermedi.');
      const data = await resp.json();

      let aiText = "Size uygun olabileceğini düşündüğüm dostlarımız aşağıdadır. Detaylı bilgi almak için üzerlerine tıklayabilirsiniz:";
      if (!data.recommendations || data.recommendations.length === 0) {
        aiText = data.message || "Aradığınız kriterlere uygun, sahiplendirilmeyi bekleyen bir evcil hayvan şu anda bulunmuyor. Kriterleri değiştirerek tekrar aramayı deneyebilirsiniz.";
      }

      // Yapay zeka yanıtını arayüze ekle
      setChatMessages(prev => [...prev, {
        sender: 'ai',
        text: aiText,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        recs: data.recommendations || []
      }]);

    } catch (err) {
      setChatMessages(prev => [...prev, {
        sender: 'ai',
        text: 'Üzgünüm, şu anda veritabanı eşleştirmesi yapamıyorum. Lütfen yapay zeka servisinin (FastAPI) çalıştığından ve internet bağlantınızdan emin olun.',
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Detay sayfasından bulunulan tek bir pet verisi
  const [detailedPet, setDetailedPet] = useState<Pet | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);

  useEffect(() => {
    if (currentPage === 'detail' && selectedPetId !== null) {
      setDetailLoading(true);
      fetch(`${BACKEND_URL}/api/pets/${selectedPetId}`)
        .then(res => res.json())
        .then(data => {
          setDetailedPet(data);
          setDetailLoading(false);
        })
        .catch(err => {
          console.error(err);
          setDetailLoading(false);
        });
    }
  }, [currentPage, selectedPetId]);

  // Detay sayfasında açıklamayı AI ile yeniden oluşturma
  const handleDetailAiRewrite = async () => {
    if (!detailedPet) return;
    setDetailLoading(true);
    try {
      const resp = await fetch(`${AI_SERVICE_URL}/generate-description`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          species: detailedPet.species,
          breed: detailedPet.breed,
          age: detailedPet.age,
          gender: detailedPet.gender
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        
        // Backend'de de açıklamayı güncelleyelim
        const updateResp = await fetch(`${BACKEND_URL}/api/pets/${detailedPet.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...detailedPet,
            description: data.description
          })
        });

        if (updateResp.ok) {
          setDetailedPet(prev => prev ? { ...prev, description: data.description } : null);
          alert('Açıklama yapay zeka tarafından başarıyla güncellendi!');
          fetchPets(); // Listeyi de tazele
        }
      }
    } catch (err) {
      alert('Açıklama güncellenemedi. AI Servisinin açık olduğundan emin olun.');
    } finally {
      setDetailLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="login-page-container">
        <div className="login-card">
          <div className="login-logo">
            <Sparkles size={36} />
            <span>PetStore AI</span>
          </div>
          <p className="login-card-subtitle">Sahiplendirme Platformuna Hoş Geldiniz</p>
          
          <div className="login-tab-buttons">
            <button 
              type="button" 
              className={`login-tab-btn ${loginTab === 'guest' ? 'active' : ''}`}
              onClick={() => setLoginTab('guest')}
            >
              Misafir Girişi
            </button>
            <button 
              type="button" 
              className={`login-tab-btn ${loginTab === 'admin' ? 'active' : ''}`}
              onClick={() => setLoginTab('admin')}
            >
              Yönetici Girişi
            </button>
          </div>

          {loginTab === 'guest' ? (
            <form className="admin-login-box" onSubmit={handleLogin}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.2rem', lineHeight: '1.4', textAlign: 'center' }}>
                Misafir olarak girip ilanları incelemek ve RAG AI asistanını denemek için bir kullanıcı adı ve şifre girin.
              </p>
              <div className="form-group">
                <label className="form-label">Kullanıcı Adı (İsminiz)</label>
                <input 
                  type="text" 
                  required 
                  className="form-control" 
                  placeholder="örneğin: suzan"
                  value={guestUsername}
                  onChange={(e) => setGuestUsername(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Şifre</label>
                <input 
                  type="password" 
                  required 
                  className="form-control" 
                  placeholder="••••"
                  value={guestPassword}
                  onChange={(e) => setGuestPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn">Kullanıcı Girişi Yap</button>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.8rem', textAlign: 'center' }}>
                Sunum için herhangi bir isim ve şifre yazıp girebilirsiniz! Sistemde kayıtlı değilseniz otomatik kayıt açılacaktır.
              </p>
            </form>
          ) : (
            <form className="admin-login-box" onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Kullanıcı Adı</label>
                <input 
                  type="text" 
                  required 
                  className="form-control" 
                  placeholder="admin"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Şifre</label>
                <input 
                  type="password" 
                  required 
                  className="form-control" 
                  placeholder="••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn">Yönetici Olarak Giriş Yap</button>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.8rem', textAlign: 'center' }}>
                Sunum için şifre: admin
              </p>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Üst Navigasyon Barı */}
      <nav className="navbar">
        <div className="logo" onClick={() => { setCurrentPage('home'); fetchPets(); }} style={{cursor: 'pointer'}}>
          <Sparkles size={24} />
          <span>PetStore AI</span>
        </div>
        <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginRight: '0.5rem' }}>
            Hoş geldin, <strong style={{ color: 'var(--primary-color)' }}>{userRole === 'admin' ? 'Yönetici' : customerName}</strong>!
          </span>
          <span 
            className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
            onClick={() => { setCurrentPage('home'); fetchPets(); }}
          >
            Dostlarımız
          </span>
          <span 
            className={`nav-link ${currentPage === 'ai-chat' ? 'active' : ''}`}
            onClick={() => setCurrentPage('ai-chat')}
          >
            AI Asistanı
          </span>
          <span 
            className={`nav-link ${currentPage === 'favorites' ? 'active' : ''}`}
            onClick={() => setCurrentPage('favorites')}
          >
            Favorilerim ({favorites.length})
          </span>
          {userRole === 'admin' && (
            <span 
              className={`nav-link ${currentPage === 'admin' ? 'active' : ''}`}
              onClick={() => setCurrentPage('admin')}
            >
              Yönetici Paneli
            </span>
          )}
          <button 
            type="button"
            className="nav-logout-btn"
            onClick={() => {
              setIsLoggedIn(false);
              setUserRole(null);
              setAdminUsername('');
              setAdminPassword('');
              setGuestUsername('');
              setGuestPassword('');
              setCustomerName('');
              setCurrentPage('home');
            }}
          >
            Çıkış Yap
          </button>
        </div>
      </nav>

      {/* --- ANA SAYFA (PET LISTESI) --- */}
      {currentPage === 'home' && (
        <>
          <div className="hero-section">
            <h1 className="hero-title">Yeni Dostunuzla Tanışın</h1>
            <p className="hero-subtitle">
              Yapay zeka destekli akıllı arama ve gerçek eşleştirme ile hayalinizdeki evcil hayvanı bugün sahiplenin.
            </p>
          </div>

          {/* Arama ve Filtreleme Formu */}
          <form className="search-filter-container" onSubmit={handleSearchSubmit}>
            <div className="search-row">
              <div className="search-input-wrapper">
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  placeholder="İsim, cins veya anahtar kelime ara..."
                  className="search-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button type="submit" className="btn" style={{width: 'auto', marginTop: 0}}>Ara</button>
            </div>
            
            <div className="filter-row">
              <select 
                className="filter-select"
                value={selectedSpecies}
                onChange={(e) => { setSelectedSpecies(e.target.value); setPage(1); }}
              >
                <option value="">Tüm Türler</option>
                <option value="Kedi">Kediler</option>
                <option value="Köpek">Köpekler</option>
                <option value="Kuş">Kuşlar</option>
                <option value="Tavşan">Tavşanlar</option>
              </select>

              <select 
                className="filter-select"
                value={selectedStatus}
                onChange={(e) => { setSelectedStatus(e.target.value); setPage(1); }}
              >
                <option value="">Tüm Durumlar</option>
                <option value="Sahiplendirilmeyi Bekliyor">Sahiplendirilmeyi Bekleyenler</option>
                <option value="Sahiplendirildi">Sahiplendirilenler</option>
              </select>

              <select 
                className="filter-select"
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
              >
                <option value="">Sıralama Yok</option>
                <option value="name">İsme Göre</option>
                <option value="price">Fiyata Göre</option>
              </select>

              {(search || selectedSpecies || selectedStatus || sortBy) && (
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{width: 'auto', marginTop: 0, padding: '0.4rem 1rem'}}
                  onClick={() => {
                    setSearch('');
                    setSelectedSpecies('');
                    setSelectedStatus('');
                    setSortBy('');
                    setPage(1);
                  }}
                >
                  Filtreleri Temizle
                </button>
              )}
            </div>
          </form>

          {/* Listeleme */}
          {loading ? (
            <div className="pet-grid">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="pet-card">
                  <div className="skeleton" style={{height: '200px', borderTopLeftRadius: '20px', borderTopRightRadius: '20px'}}></div>
                  <div className="pet-info">
                    <div className="skeleton skeleton-text" style={{width: '30%'}}></div>
                    <div className="skeleton skeleton-title"></div>
                    <div className="skeleton skeleton-text" style={{width: '90%'}}></div>
                    <div className="skeleton skeleton-text" style={{width: '80%'}}></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="status-info-container">
              <AlertCircle size={48} className="text-red" style={{color: '#ef4444'}} />
              <h3 className="status-info-title">Veriler Yüklenemedi</h3>
              <p className="status-info-text">{error}</p>
              <button className="btn" style={{width: 'auto'}} onClick={fetchPets}>Yeniden Dene</button>
            </div>
          ) : pets.length === 0 ? (
            <div className="status-info-container">
              <Info size={48} className="text-muted" />
              <h3 className="status-info-title">Dostumuz Bulunamadı</h3>
              <p className="status-info-text">Seçtiğiniz kriterlere uyan evcil hayvan bulunmuyor.</p>
            </div>
          ) : (
            <>
              <div className="pet-grid">
                {pets.map(pet => (
                  <div key={pet.id} className="pet-card" onClick={() => openPetDetail(pet.id)} style={{cursor: 'pointer'}}>
                    <div className="pet-image-wrapper">
                      <img 
                        src={pet.imageUrl ? `${BACKEND_URL}${pet.imageUrl}` : 'https://placehold.co/600x400?text=Pet+Photo'} 
                        alt={pet.name} 
                        className="pet-image"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/600x400?text=Görsel+Bulunamadı';
                        }}
                      />
                      
                      {/* Favori Butonu */}
                      <button 
                        className={`fav-btn ${favorites.includes(pet.id) ? 'is-fav' : ''}`}
                        onClick={(e) => toggleFavorite(pet.id, e)}
                      >
                        <Heart size={20} fill={favorites.includes(pet.id) ? 'currentColor' : 'none'} />
                      </button>

                      {/* Durum Tag'i */}
                      <span className={`status-badge ${pet.status === 'Sahiplendirilmeyi Bekliyor' ? 'available' : pet.status === 'İncelemede' ? 'review' : 'adopted'}`}>
                        {pet.status}
                      </span>
                    </div>

                    <div className="pet-info">
                      <span className="pet-breed-species">{pet.species} &bull; {pet.breed}</span>
                      
                      <div className="pet-name-row">
                        <h3 className="pet-name">{pet.name}</h3>
                        <span className="pet-price">
                          {pet.price === 0 ? 'Ücretsiz' : `${pet.price.toLocaleString('tr-TR')} ₺`}
                        </span>
                      </div>

                      <div className="pet-tags">
                        <span className="pet-tag">{pet.age}</span>
                        <span className="pet-tag">{pet.gender}</span>
                      </div>

                      <p className="pet-description">{pet.description || 'Bu sevimli dostumuz hakkında henüz bir açıklama eklenmedi.'}</p>
                      
                      <button 
                        className="btn" 
                        disabled={pet.status !== 'Sahiplendirilmeyi Bekliyor'}
                        onClick={(e) => openOrderModal(pet, e)}
                      >
                        {pet.status === 'Sahiplendirilmeyi Bekliyor' ? (
                          <>
                            <ShoppingBag size={18} />
                            <span>Sahiplen</span>
                          </>
                        ) : pet.status === 'İncelemede' ? (
                          'İncelemede'
                        ) : 'Sahiplendirildi'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sayfalama (Pagination) Kontrolleri */}
              {totalPages > 1 && (
                <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginBottom: '3rem'}}>
                  <button 
                    className="btn btn-secondary" 
                    style={{width: 'auto', marginTop: 0, padding: '0.5rem 0.8rem'}}
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span>Sayfa {page} / {totalPages}</span>
                  <button 
                    className="btn btn-secondary" 
                    style={{width: 'auto', marginTop: 0, padding: '0.5rem 0.8rem'}}
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* --- DETAY SAYFASI --- */}
      {currentPage === 'detail' && detailedPet && (
        <div style={{paddingBottom: '3rem'}}>
          <button 
            className="btn btn-secondary" 
            style={{width: 'auto', margin: '2rem 0 1rem 2rem'}}
            onClick={() => setCurrentPage('home')}
          >
            <ChevronLeft size={18} />
            <span>Geri Dön</span>
          </button>

          {detailLoading ? (
            <div className="status-info-container">
              <RefreshCw className="animate-spin" size={36} />
              <p>Dostumuzun bilgileri getiriliyor...</p>
            </div>
          ) : (
            <div className="detail-container">
              <div className="detail-image-card">
                <img 
                  src={detailedPet.imageUrl ? `${BACKEND_URL}${detailedPet.imageUrl}` : 'https://placehold.co/600x400'} 
                  alt={detailedPet.name}
                  style={{width: '100%', height: '100%', objectFit: 'cover'}}
                />
              </div>
              <div className="detail-content">
                <div className="detail-title-row">
                  <div>
                    <span className="pet-breed-species" style={{fontSize: '1rem'}}>{detailedPet.species} &bull; {detailedPet.breed}</span>
                    <h2 className="hero-title" style={{fontSize: '2.5rem', marginBottom: 0, marginTop: '0.5rem', textAlign: 'left'}}>{detailedPet.name}</h2>
                  </div>
                  <span className="pet-price" style={{fontSize: '2rem'}}>
                    {detailedPet.price === 0 ? 'Ücretsiz' : `${detailedPet.price.toLocaleString('tr-TR')} ₺`}
                  </span>
                </div>

                <div className="pet-tags" style={{marginBottom: '1.5rem'}}>
                  <span className="pet-tag" style={{padding: '0.5rem 1rem', fontSize: '0.95rem'}}>{detailedPet.age}</span>
                  <span className="pet-tag" style={{padding: '0.5rem 1rem', fontSize: '0.95rem'}}>{detailedPet.gender}</span>
                  <span className="pet-tag" style={{padding: '0.5rem 1rem', fontSize: '0.95rem', color: detailedPet.status === 'Sahiplendirilmeyi Bekliyor' ? '#10b981' : detailedPet.status === 'İncelemede' ? '#f59e0b' : '#9ca3af'}}>
                    {detailedPet.status}
                  </span>
                </div>

                <div className="detail-desc-box">
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                    <h4 style={{margin: 0, fontSize: '1.1rem'}}>Hikayesi & Özellikleri</h4>
                    
                    {/* Detay sayfasında açıklamayı yapay zeka ile yeniden yazma butonu */}
                    <button 
                      className="btn btn-ai-gen"
                      onClick={handleDetailAiRewrite}
                      disabled={detailLoading}
                    >
                      <Sparkles size={14} />
                      <span>AI ile Yeniden Yaz</span>
                    </button>
                  </div>
                  <p style={{lineHeight: 1.6, margin: 0, color: 'var(--text-muted)'}}>{detailedPet.description || 'Açıklama belirtilmemiş.'}</p>
                </div>

                <button 
                  className="btn" 
                  style={{padding: '1.2rem', fontSize: '1.1rem', marginTop: '2rem'}}
                  disabled={detailedPet.status !== 'Sahiplendirilmeyi Bekliyor'}
                  onClick={(e) => openOrderModal(detailedPet, e)}
                >
                  {detailedPet.status === 'Sahiplendirilmeyi Bekliyor' ? (
                    <>
                      <ShoppingBag size={20} />
                      <span>Sahiplenme Talebi Oluştur</span>
                    </>
                  ) : detailedPet.status === 'İncelemede' ? (
                    'Sahiplenme Talebi Alındı'
                  ) : 'Sahiplendirildi'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- FAVORILER SAYFASI --- */}
      {currentPage === 'favorites' && (
        <div style={{paddingBottom: '3rem'}}>
          <div className="hero-section">
            <h1 className="hero-title">Favori Dostlarım</h1>
            <p className="hero-subtitle">Sahiplenmek istediğiniz veya takibe aldığınız sevimli canlılar.</p>
          </div>

          {favorites.length === 0 ? (
            <div className="status-info-container">
              <Heart size={48} className="text-muted" />
              <h3 className="status-info-title">Henüz Favori Yok</h3>
              <p className="status-info-text">
                Beğendiğiniz hayvanların sağ üst köşesindeki kalp simgesine tıklayarak favorilerinize ekleyebilirsiniz.
              </p>
              <button className="btn" style={{width: 'auto'}} onClick={() => setCurrentPage('home')}>Hayvanları Listele</button>
            </div>
          ) : (
            <div className="pet-grid">
              {/* Not: Favoriler listesi, LocalStorage'da tutulan ID'ler ile genel pets listesini eşleştirerek ekrana basar */}
              {pets
                .filter(p => favorites.includes(p.id))
                .map(pet => (
                  <div key={pet.id} className="pet-card" onClick={() => openPetDetail(pet.id)} style={{cursor: 'pointer'}}>
                    <div className="pet-image-wrapper">
                      <img 
                        src={pet.imageUrl ? `${BACKEND_URL}${pet.imageUrl}` : 'https://placehold.co/600x400'} 
                        alt={pet.name} 
                        className="pet-image"
                      />
                      <button 
                        className="fav-btn is-fav"
                        onClick={(e) => toggleFavorite(pet.id, e)}
                      >
                        <Heart size={20} fill="currentColor" />
                      </button>
                      <span className={`status-badge ${pet.status === 'Sahiplendirilmeyi Bekliyor' ? 'available' : pet.status === 'İncelemede' ? 'review' : 'adopted'}`}>
                        {pet.status}
                      </span>
                    </div>

                    <div className="pet-info">
                      <span className="pet-breed-species">{pet.species} &bull; {pet.breed}</span>
                      <div className="pet-name-row">
                        <h3 className="pet-name">{pet.name}</h3>
                        <span className="pet-price">{pet.price === 0 ? 'Ücretsiz' : `${pet.price.toLocaleString()} ₺`}</span>
                      </div>
                      <div className="pet-tags">
                        <span className="pet-tag">{pet.age}</span>
                        <span className="pet-tag">{pet.gender}</span>
                      </div>
                      <p className="pet-description">{pet.description}</p>
                      
                      <button 
                        className="btn" 
                        disabled={pet.status !== 'Sahiplendirilmeyi Bekliyor'}
                        onClick={(e) => openOrderModal(pet, e)}
                      >
                        {pet.status === 'Sahiplendirilmeyi Bekliyor' ? 'Sahiplen' : pet.status === 'İncelemede' ? 'İncelemede' : 'Sahiplendirildi'}
                      </button>
                    </div>
                  </div>
                ))}
              {/* Eğer şu an sayfadaki filtrelenmiş pets listesinde görünmeyen favoriler varsa yedek gösterim */}
              {pets.filter(p => favorites.includes(p.id)).length < favorites.length && (
                <div style={{gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1rem'}}>
                  Görünmeyen diğer favorileriniz için ana sayfadaki filtreleri sıfırlayabilirsiniz.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* --- AI CHAT ASISTANI SAYFASI (RAG) --- */}
      {currentPage === 'ai-chat' && (
        <div className="chat-container">
          <div className="chat-header">
            <Sparkles size={24} className="text-primary" style={{color: 'var(--primary-color)'}} />
            <div>
              <h3 className="chat-header-title">Akıllı Evcil Hayvan Öneri Asistanı</h3>
              <span className="chat-header-subtitle">RAG Teknolojisi ile Gerçek Pet Veritabanından Öneriler Sunar</span>
            </div>
          </div>

          <div className="chat-messages">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.sender}`}>
                <div className="chat-bubble">
                  <div>{msg.text}</div>
                  
                  {/* Önerilen dostlarımızın kartları (Eğer AI öneri sunduysa tetiklenir) */}
                  {msg.recs && msg.recs.length > 0 && (
                    <div className="chat-recs-container">
                      {msg.recs.map((rec, rIdx) => (
                        <div key={rIdx} className="chat-rec-card" onClick={() => openPetDetail(rec.petId)} style={{cursor: 'pointer'}}>
                          <div>
                            <strong style={{color: 'var(--primary-color)'}}>{rec.name}</strong>
                            <p style={{margin: '0.2rem 0 0', fontSize: '0.85rem', color: 'var(--text-muted)'}}>{rec.reason}</p>
                          </div>
                          <ArrowRight size={16} style={{marginLeft: '1rem', flexShrink: 0}} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <span className="chat-time">{msg.time}</span>
              </div>
            ))}
            
            {chatLoading && (
              <div className="chat-message ai">
                <div className="chat-bubble" style={{display: 'flex', gap: '0.4rem', padding: '1rem'}}>
                  <span className="skeleton" style={{width: '8px', height: '8px', borderRadius: '50%'}}></span>
                  <span className="skeleton" style={{width: '8px', height: '8px', borderRadius: '50%', animationDelay: '0.2s'}}></span>
                  <span className="skeleton" style={{width: '8px', height: '8px', borderRadius: '50%', animationDelay: '0.4s'}}></span>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          <form className="chat-input-area" onSubmit={handleSendChatMessage}>
            <input 
              type="text" 
              placeholder="Yaşam tarzınızı yazın (Örn: Bahçeli evim var, büyük bir köpek arıyorum)..." 
              className="chat-input"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={chatLoading}
            />
            <button type="submit" className="chat-send-btn" disabled={chatLoading}>
              <MessageSquare size={20} />
            </button>
          </form>
        </div>
      )}

      {/* --- ADMIN YÖNETICI PANELI --- */}
      {currentPage === 'admin' && (
        <div className="admin-container">
          <div className="admin-header">
            <div>
              <h1 className="hero-title" style={{fontSize: '2rem', marginBottom: 0, textAlign: 'left'}}>Yönetici Paneli</h1>
              <p className="hero-subtitle" style={{marginBottom: 0}}>Yeni ilanlar ekleyin, bilgileri güncelleyin veya siparişleri kontrol edin.</p>
            </div>
            <button className="btn" style={{width: 'auto'}} onClick={() => openPetFormModal(null)}>
              <Plus size={18} />
              <span>Yeni Pet Ekle</span>
            </button>
          </div>

          {/* Evcil Hayvan Tablosu */}
          <div className="orders-table-wrapper" style={{marginBottom: '3rem'}}>
            <h3 style={{padding: '1.2rem 1.5rem 0', margin: 0}}>Mevcut Evcil Hayvan Listesi</h3>
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Görsel</th>
                  <th>İsim</th>
                  <th>Tür</th>
                  <th>Cins</th>
                  <th>Yaş</th>
                  <th>Durum</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {pets.map(pet => (
                  <tr key={pet.id}>
                    <td>
                      <img 
                        src={pet.imageUrl ? `${BACKEND_URL}${pet.imageUrl}` : 'https://placehold.co/50'} 
                        alt={pet.name} 
                        style={{width: '40px', height: '40px', objectFit: 'cover', borderRadius: '8px'}}
                      />
                    </td>
                    <td><strong>{pet.name}</strong></td>
                    <td>{pet.species}</td>
                    <td>{pet.breed}</td>
                    <td>{pet.age}</td>
                    <td>
                      <span style={{
                        padding: '0.2rem 0.6rem', 
                        borderRadius: '50px', 
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        background: pet.status === 'Sahiplendirilmeyi Bekliyor' ? 'rgba(16,185,129,0.2)' : pet.status === 'İncelemede' ? 'rgba(245,158,11,0.2)' : 'rgba(107,114,128,0.2)',
                        color: pet.status === 'Sahiplendirilmeyi Bekliyor' ? '#10b981' : pet.status === 'İncelemede' ? '#f59e0b' : '#9ca3af'
                      }}>
                        {pet.status}
                      </span>
                    </td>
                    <td>
                      <div style={{display: 'flex', gap: '0.5rem'}}>
                        <button 
                          className="btn btn-secondary" 
                          style={{width: 'auto', marginTop: 0, padding: '0.4rem'}}
                          onClick={() => openPetFormModal(pet)}
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          className="btn btn-secondary" 
                          style={{width: 'auto', marginTop: 0, padding: '0.4rem', color: '#ef4444', borderColor: 'rgba(239,68,68,0.2)'}}
                          onClick={() => handleDeletePet(pet.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sahiplenme Talepleri Tablosu */}
          <div className="orders-table-wrapper">
            <h3 style={{padding: '1.2rem 1.5rem 0', margin: 0}}>Sahiplenme Talepleri (Siparişler)</h3>
            {adminOrders.length === 0 ? (
              <p style={{padding: '1.5rem', color: 'var(--text-muted)', margin: 0}}>Henüz bir sahiplenme talebi oluşturulmadı.</p>
            ) : (
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Sipariş ID</th>
                    <th>Hayvan</th>
                    <th>Müşteri Adı</th>
                    <th>E-posta</th>
                    <th>Telefon</th>
                    <th>Tarih</th>
                    <th>Durum</th>
                  </tr>
                </thead>
                <tbody>
                  {adminOrders.map(order => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>
                        <strong>{order.pet?.name || `Pet (ID: ${order.petId})`}</strong> 
                        <span style={{color: 'var(--text-muted)', fontSize: '0.8rem'}}> ({order.pet?.species})</span>
                      </td>
                      <td>{order.customerName}</td>
                      <td>{order.customerEmail}</td>
                      <td>{order.customerPhone}</td>
                      <td>{new Date(order.orderDate).toLocaleDateString('tr-TR')}</td>
                      <td>
                        {order.status === 'Beklemede' ? (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button 
                              className="btn btn-secondary" 
                              style={{ width: 'auto', marginTop: 0, padding: '0.3rem 0.6rem', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderColor: 'rgba(16,185,129,0.2)', fontSize: '0.85rem' }}
                              onClick={() => handleApproveOrder(order.id)}
                            >
                              Onayla
                            </button>
                            <button 
                              className="btn btn-secondary" 
                              style={{ width: 'auto', marginTop: 0, padding: '0.3rem 0.6rem', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderColor: 'rgba(239,68,68,0.2)', fontSize: '0.85rem' }}
                              onClick={() => handleRejectOrder(order.id)}
                            >
                              Reddet
                            </button>
                          </div>
                        ) : (
                          <span style={{
                            color: order.status === 'Onaylandı' ? '#10b981' : order.status === 'Reddedildi' ? '#ef4444' : '#9ca3af', 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.3rem', 
                            fontSize: '0.9rem', 
                            fontWeight: 600
                          }}>
                            {order.status === 'Onaylandı' ? <Check size={16} /> : <X size={16} />}
                            <span>{order.status}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* --- SAHIPLENME MODALI --- */}
      {showOrderModal && orderPet && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowOrderModal(false)}>
              <X size={20} />
            </button>
            <h3 className="modal-title">Sahiplenme Talebi</h3>
            <p style={{color: 'var(--text-muted)', marginBottom: '1.5rem'}}>
              <strong>{orderPet.name}</strong> isimli sevimli dostumuzu sahiplenmek için lütfen iletişim bilgilerinizi giriniz.
            </p>
            
            <form onSubmit={handleOrderSubmit}>
              <div className="form-group">
                <label className="form-label">Adınız Soyadınız</label>
                <input 
                  type="text" 
                  required 
                  className="form-control"
                  placeholder="Ahmet Yılmaz"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">E-posta Adresiniz</label>
                <input 
                  type="email" 
                  required 
                  className="form-control"
                  placeholder="ahmet@example.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Telefon Numaranız</label>
                <input 
                  type="tel" 
                  required 
                  className="form-control"
                  placeholder="0555 123 45 67"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              <button type="submit" className="btn" disabled={orderSubmitting}>
                {orderSubmitting ? 'Talebiniz Alınıyor...' : 'Talebi Tamamla'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- YENI PET EKLEME / DÜZENLEME MODALI --- */}
      {showPetModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{maxWidth: '800px', width: '90%', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem'}}>
            <button className="modal-close" onClick={() => setShowPetModal(false)}>
              <X size={20} />
            </button>

            {/* Sol Sütun: Form Bilgileri */}
            <div>
              <h3 className="modal-title" style={{marginBottom: '1rem'}}>
                {editingPet ? 'Evcil Hayvanı Düzenle' : 'Yeni Evcil Hayvan Ekle'}
              </h3>
              
              <form onSubmit={handlePetFormSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">İsim</label>
                    <input 
                      type="text" 
                      required 
                      className="form-control" 
                      placeholder="Örn: Pamuk"
                      value={petFormName}
                      onChange={(e) => setPetFormName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tür</label>
                    <select 
                      className="form-control"
                      value={petFormSpecies}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPetFormSpecies(val);
                        // Kategori ID'sini otomatik tür ile eşleştirelim
                        if (val === 'Kedi') setPetFormCategoryId(1);
                        else if (val === 'Köpek') setPetFormCategoryId(2);
                        else if (val === 'Kuş') setPetFormCategoryId(3);
                        else if (val === 'Tavşan') setPetFormCategoryId(4);
                      }}
                    >
                      <option value="Kedi">Kedi</option>
                      <option value="Köpek">Köpek</option>
                      <option value="Kuş">Kuş</option>
                      <option value="Tavşan">Tavşan</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Cins</label>
                    <input 
                      type="text" 
                      required 
                      className="form-control" 
                      placeholder="Örn: Van Kedisi"
                      value={petFormBreed}
                      onChange={(e) => setPetFormBreed(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Yaş</label>
                    <input 
                      type="text" 
                      required 
                      className="form-control" 
                      placeholder="Örn: 6 Aylık, 2 Yaşında"
                      value={petFormAge}
                      onChange={(e) => setPetFormAge(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Cinsiyet</label>
                    <select 
                      className="form-control"
                      value={petFormGender}
                      onChange={(e) => setPetFormGender(e.target.value)}
                    >
                      <option value="Erkek">Erkek</option>
                      <option value="Dişi">Dişi</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Destek Ücreti (₺)</label>
                    <input 
                      type="number" 
                      required 
                      className="form-control" 
                      value={petFormPrice}
                      onChange={(e) => setPetFormPrice(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem'}}>
                    <label className="form-label" style={{margin: 0}}>Açıklama</label>
                    
                    {/* Admin Formunda AI ile Açıklama Üretme Butonu */}
                    <button 
                      type="button" 
                      className="btn btn-ai-gen"
                      onClick={generateAIDescription}
                      disabled={aiGeneratingDesc}
                    >
                      <Sparkles size={12} />
                      {aiGeneratingDesc ? 'AI Üretiyor...' : 'AI ile Açıklama Yaz'}
                    </button>
                  </div>
                  <textarea 
                    rows={4} 
                    className="form-control" 
                    placeholder="Bu evcil hayvanın hikayesi, kişiliği veya aşı durumları..."
                    value={petFormDescription}
                    onChange={(e) => setPetFormDescription(e.target.value)}
                    style={{resize: 'none'}}
                  />
                </div>

                <button type="submit" className="btn">
                  {editingPet ? 'Değişiklikleri Kaydet' : 'Evcil Hayvanı Kaydet'}
                </button>
              </form>
            </div>

            {/* Sağ Sütun: AI Vision (Fotoğraf Tanıma) ve Dosya Yükleme */}
            <div style={{borderLeft: '1px solid var(--border-color)', paddingLeft: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
              <div>
                <h4 style={{margin: '0 0 0.8rem'}}>Yapay Zeka ile Görsel Analiz (Opsiyonel)</h4>
                <p style={{fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0 0 1rem'}}>
                  Hayvanın resmini yükleyerek türünü ve cinsini yapay zekanın tahmin etmesini sağlayabilirsiniz.
                </p>
                <div className="file-upload-box">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleVisionFileChange} 
                    id="vision-file-input" 
                    style={{display: 'none'}} 
                  />
                  <label htmlFor="vision-file-input" style={{cursor: 'pointer', display: 'block'}}>
                    <Upload size={24} style={{margin: '0 auto 0.5rem', color: 'var(--text-muted)'}} />
                    <span style={{fontSize: '0.85rem'}}>Analiz İçin Görsel Seç</span>
                  </label>
                  {visionPreview && (
                    <img src={visionPreview} alt="Analiz önizleme" className="file-upload-preview" style={{height: '90px'}} />
                  )}
                </div>
                {visionFile && (
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={handleVisionAnalyze}
                    disabled={visionAnalyzing}
                    style={{padding: '0.5rem', fontSize: '0.85rem'}}
                  >
                    {visionAnalyzing ? 'Analiz Ediliyor...' : 'Görseli Analiz Et'}
                  </button>
                )}
                {visionResult && (
                  <div style={{
                    marginTop: '0.8rem', 
                    padding: '0.8rem', 
                    background: 'rgba(16,185,129,0.08)', 
                    border: '1px solid rgba(16,185,129,0.3)',
                    borderRadius: '8px',
                    fontSize: '0.85rem'
                  }}>
                    <div style={{color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem'}}>
                      <Check size={16} />
                      <span>Analiz Tamamlandı!</span>
                    </div>
                    <strong>Tür:</strong> {visionResult.species} <br />
                    <strong>Cins:</strong> {visionResult.breed} <br />
                    <strong>Güven Skoru:</strong> %{Math.round(visionResult.confidence * 100)}
                  </div>
                )}
              </div>

              <div>
                <h4 style={{margin: '0 0 0.8rem'}}>Kart Resmi Yükle</h4>
                <div className="file-upload-box">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                    id="pet-file-input" 
                    style={{display: 'none'}} 
                  />
                  <label htmlFor="pet-file-input" style={{cursor: 'pointer', display: 'block'}}>
                    <Upload size={24} style={{margin: '0 auto 0.5rem', color: 'var(--text-muted)'}} />
                    <span style={{fontSize: '0.85rem'}}>İlan Fotoğrafı Seç</span>
                  </label>
                  {filePreview ? (
                    <img src={filePreview} alt="Önizleme" className="file-upload-preview" />
                  ) : editingPet?.imageUrl ? (
                    <img src={`${BACKEND_URL}${editingPet.imageUrl}`} alt="Mevcut Görsel" className="file-upload-preview" />
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
