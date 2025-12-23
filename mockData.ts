import { User, ProjectListing, PanoPost } from './types';

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Elif',
    university: 'Boğaziçi Üni',
    major: 'Psikoloji',
    bio: 'Kampüs kahvecilerinde çalışmayı severim. Vize haftası stresini atmak için yürüyüş arkadaşı arıyorum.',
    avatar: 'https://picsum.photos/400/600?random=1',
    skills: ['Empati', 'İngilizce', 'Yazma'],
    interests: ['Kahve', 'Yoga', 'Sinema', 'Kediler']
  },
  {
    id: '2',
    name: 'Can',
    university: 'İTÜ',
    major: 'Bilgisayar Müh.',
    bio: 'Startup fikrim var ama frontend yazacak vaktim yok. Kodlama ve basketbol üzerine konuşabiliriz.',
    avatar: 'https://picsum.photos/400/600?random=2',
    skills: ['Python', 'AI', 'React'],
    interests: ['Kodlama', 'Basketbol', 'Startup', 'Sci-Fi']
  },
  {
    id: '3',
    name: 'Zeynep',
    university: 'Yıldız Teknik',
    major: 'Mimarlık',
    bio: 'Maket yapmaktan parmaklarım yapıştı. Beşiktaş çarşıda takılmayı sevenler sağa kaydırsın.',
    avatar: 'https://picsum.photos/400/600?random=3',
    skills: ['Tasarım', 'SketchUp', 'Fotoğraf'],
    interests: ['Mimari', 'Sergiler', 'Fotoğrafçılık']
  },
  {
    id: '4',
    name: 'Mehmet',
    university: 'Koç Üni',
    major: 'Ekonomi',
    bio: 'Finans kulübü başkanıyım. Networking ve tenis maçları için buradayım.',
    avatar: 'https://picsum.photos/400/600?random=4',
    skills: ['Analiz', 'Liderlik', 'Excel'],
    interests: ['Tenis', 'Borsa', 'Seyahat']
  }
];

export const mockProjects: ProjectListing[] = [
  {
    id: '101',
    title: 'Kampüs içi İkinci El Pazarı (Sürdürülebilir Takas)',
    description: 'Öğrencilerin kullanmadıkları ders kitapları, elektronik eşyalar ve yurt malzemelerini güvenle satabileceği veya takas edebileceği kapsamlı bir mobil uygulama geliştiriyoruz. Backend tarafında Node.js kullanıyoruz ve yapısı büyük ölçüde hazır. Şu anda modern, akıcı ve kullanıcı dostu bir arayüz tasarlayacak UI/UX Designer ve bu tasarımı hayata geçirecek React Native geliştiricilerine ihtiyacımız var. Proje, İTÜ Teknokent ön kuluçka programına başvurmayı hedefliyor.',
    ownerName: 'Can (İTÜ)',
    ownerId: '2',
    lookingFor: ['UI/UX Designer', 'React Native Dev'],
    tags: ['Mobile App', 'Sürdürülebilirlik', 'Marketplace'],
    postedDate: '2 saat önce'
  },
  {
    id: '102',
    title: 'AI Tabanlı Ders Notu Asistanı',
    description: 'Ders sırasında alınan ses kayıtlarını otomatik olarak metne döküp, önemli kısımları özetleyen ve sınav öncesi çalışma kartları (flashcards) oluşturan yapay zeka destekli bir web aracı. MVP aşamasındayız ve temel fonksiyonlar çalışıyor. Ürünü öğrenci topluluklarına tanıtacak Marketing ekibi arkadaşları ve frontend tarafında React/Next.js konusunda deneyimli Fullstack Developer arıyoruz. Hedefimiz final dönemine kadar 500 aktif kullanıcıya ulaşmak.',
    ownerName: 'Ayşe (YTÜ)',
    ownerId: '5',
    lookingFor: ['Marketing', 'Fullstack Dev'],
    tags: ['AI', 'EdTech', 'Productivity'],
    postedDate: '1 gün önce'
  },
  {
    id: '103',
    title: 'Kampüs Etkinlik ve Sosyalleşme Ağı',
    description: 'Farklı üniversitelerdeki kulüp etkinliklerini tek bir platformda toplayan, öğrencilerin ilgi alanlarına göre etkinlik bulmasını sağlayan sosyal bir platform. Etkinlik biletleme, QR kod ile giriş ve katılımcı analitiği gibi özellikler planlıyoruz. Veri tabanı tasarımı ve backend API geliştirme süreçlerinde yer alacak, takım çalışmasına yatkın Backend Developer arkadaşlar arıyoruz.',
    ownerName: 'Mehmet (Koç)',
    ownerId: '4',
    lookingFor: ['Backend Dev', 'Data Analyst'],
    tags: ['Social', 'Events', 'Networking'],
    postedDate: '3 gün önce'
  }
];

export const mockPano: PanoPost[] = [
  {
    id: '201',
    type: 'sports',
    title: 'Bu akşam halı saha 2 kişi eksik!',
    content: 'Ayazağa kampüsü halı saha, 21:00-22:00. Kaleci olursa süper olur.',
    author: 'Burak',
    time: '15 dk önce',
    location: 'Ayazağa'
  },
  {
    id: '202',
    type: 'housing',
    title: 'Kadıköy ev arkadaşı aranıyor',
    content: '3+1 eve 3. kişiyi arıyoruz. Kira makul, kedi dostu olması şart.',
    author: 'Selin',
    time: '3 saat önce',
    location: 'Kadıköy'
  },
  {
    id: '203',
    type: 'workshop',
    title: 'Ücretsiz Kil Atölyesi',
    content: 'Güzel Sanatlar fakültesinde yarın 14:00\'te başlangıç seviye atölye.',
    author: 'Sanat Kulübü',
    time: '5 saat önce',
    location: 'Giriş Kat'
  },
  {
    id: '204',
    type: 'study',
    title: 'Final haftası Calculus çalışma grubu',
    content: 'Kütüphane 2. kat, kahveler benden.',
    author: 'Mert',
    time: 'Dün',
    location: 'Kütüphane'
  }
];