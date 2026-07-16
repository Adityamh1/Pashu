import { useState, useEffect } from 'react';
import { PlusCircle, Search, MapPin, Grid, Heart, Shield, Sparkles, MessageCircle, AlertCircle, ShoppingBag, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Listing, FilterOptions, AnimalCategory } from './types';
import { SEED_LISTINGS, MAHARASHTRA_DISTRICTS } from './data';
import ListingCard from './components/ListingCard';
import ListingDetailModal from './components/ListingDetailModal';
import AddListingModal from './components/AddListingModal';
import DonateModal from './components/DonateModal';
import DownloadModal from './components/DownloadModal';
import AdSenseSettingsModal from './components/AdSenseSettingsModal';
import AdSenseBanner from './components/AdSenseBanner';
import DeployModal from './components/DeployModal';

export default function App() {
  // Load local listings from localStorage
  const [localListings, setLocalListings] = useState<Listing[]>(() => {
    const saved = localStorage.getItem('maharashtra_pashu_listings');
    return saved ? JSON.parse(saved) : [];
  });

  // Combine pre-seeded listings with local listings
  const [listings, setListings] = useState<Listing[]>([]);

  // Update listings when local listings change
  useEffect(() => {
    const combined = [...localListings, ...SEED_LISTINGS];
    const uniqueMap = new Map<string, Listing>();
    combined.forEach((item) => {
      if (item && item.id) {
        uniqueMap.set(item.id, item);
      }
    });
    setListings(Array.from(uniqueMap.values()));
    localStorage.setItem('maharashtra_pashu_listings', JSON.stringify(localListings));
  }, [localListings]);

  // Selected animal detail modal
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Add listing modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Donate and Download modal states
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [isAdSenseModalOpen, setIsAdSenseModalOpen] = useState(false);
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
  const [adsenseKey, setAdsenseKey] = useState(0);

  // Active view tab ('all' | 'cow' | 'buffalo' | 'dog' | 'my-ads')
  const [activeTab, setActiveTab] = useState<string>('all');

  // Filters State
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('newest'); // 'newest' | 'price-asc' | 'price-desc'

  // Notification Banner
  const [showNotification, setShowNotification] = useState(true);

  // Handlers
  const handleAddListing = (newListing: Listing) => {
    setLocalListings((prev) => [newListing, ...prev]);
    // Scroll to the top of listings
    const element = document.getElementById('listings-container');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDeleteListing = (id: string) => {
    setLocalListings((prev) => prev.filter((item) => item.id !== id));
  };

  // Filter and sort listings
  const filteredListings = listings
    .filter((item) => {
      // 1. Tab / Category Filter
      if (activeTab === 'my-ads') {
        return item.isLocal === true;
      }
      if (activeTab !== 'all' && item.category !== activeTab) {
        return false;
      }

      // 2. District Filter
      if (districtFilter !== 'all' && item.district !== districtFilter) {
        return false;
      }

      // 3. Search Query (Breed, location, seller name, details)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        return (
          item.breed.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query) ||
          item.district.toLowerCase().includes(query) ||
          item.sellerName.toLowerCase().includes(query) ||
          item.details.toLowerCase().includes(query)
        );
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') {
        return a.price - b.price;
      }
      if (sortBy === 'price-desc') {
        return b.price - a.price;
      }
      // Newest first (Local listings first, then default seed sorting)
      if (a.isLocal && !b.isLocal) return -1;
      if (!a.isLocal && b.isLocal) return 1;
      return b.id.localeCompare(a.id);
    });

  // Get dynamic counts
  const totalCount = listings.length;
  const cowCount = listings.filter((item) => item.category === 'cow').length;
  const buffaloCount = listings.filter((item) => item.category === 'buffalo').length;
  const dogCount = listings.filter((item) => item.category === 'dog').length;
  const henCount = listings.filter((item) => item.category === 'hen').length;
  const eggCount = listings.filter((item) => item.category === 'egg').length;
  const manureCount = listings.filter((item) => item.category === 'manure').length;
  const fodderCount = listings.filter((item) => item.category === 'fodder').length;
  const myAdsCount = localListings.length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-amber-100 selection:text-amber-900 pb-16">
      {/* 1. Header Banner with Local context */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200/80 shadow-xs backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-600 flex items-center justify-center text-white shadow-md shadow-amber-600/10 shrink-0">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-sans tracking-tight">
                  महाराष्ट्र पशू बाजार
                </h1>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-sm">
                  थेट खरेदी
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                गाय, म्हैस, कुत्रा, कोंबडी, अंडी, शेणखत आणि मका चारा खरेदी-विक्रीचे सोपे व्यासपीठ (No Sign Up)
              </p>
            </div>
          </div>

          {/* Call to Action Button */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setIsDownloadModalOpen(true)}
              className="flex-1 sm:flex-none bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold py-2 px-3 sm:px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1 border border-amber-200 cursor-pointer"
            >
              📲 अॅप डाउनलोड
            </button>
            <button
              onClick={() => setIsDonateModalOpen(true)}
              className="flex-1 sm:flex-none bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold py-2 px-3 sm:px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1 border border-rose-100 cursor-pointer"
            >
              ❤️ मदत करा
            </button>
            <button
              onClick={() => setIsAdSenseModalOpen(true)}
              className="flex-1 sm:flex-none bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold py-2 px-3 sm:px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1 border border-slate-200 cursor-pointer"
            >
              ⚙️ ॲडसेन्स (AdSense)
            </button>
            <button
              onClick={() => setIsDeployModalOpen(true)}
              className="flex-1 sm:flex-none bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold py-2 px-3 sm:px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1 border border-slate-200 cursor-pointer"
            >
              🚀 फ्री पब्लिश (Deploy)
            </button>
            <button
              onClick={() => setIsAddModalOpen(true)}
              id="header-add-ad-btn"
              className="flex-2 sm:flex-none bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-xl text-xs sm:text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              जाहिरात टाका
            </button>
          </div>
        </div>
      </header>

      {/* 2. Top Informational Notice */}
      {showNotification && (
        <div className="bg-amber-500 text-amber-950 px-4 py-3 text-center text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 relative">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>
            <strong>कोणतेही रजिस्ट्रेशन आवश्यक नाही!</strong> विनामूल्य जाहिरात टाका, फोटो पेस्ट करा आणि थेट ग्राहकांशी संपर्क साधा.
          </span>
          <button
            onClick={() => setShowNotification(false)}
            className="absolute right-3 hover:bg-amber-600/30 p-1 rounded-full transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. Main Container */}
      <main className="max-w-7xl mx-auto px-4 mt-6 sm:mt-8 space-y-6">

        {/* Header AdSense Ad Placement */}
        <AdSenseBanner 
          key={`header-ad-${adsenseKey}`}
          placement="header" 
          onConfigureClick={() => setIsAdSenseModalOpen(true)} 
        />
        
        {/* Statistics Widgets */}
        <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'एकूण उपलब्ध', count: totalCount, color: 'text-slate-800 bg-white border-slate-100' },
            { label: '🐄 गायी (Cows)', count: cowCount, color: 'text-emerald-700 bg-emerald-50/50 border-emerald-100' },
            { label: '🐃 म्हशी (Buffaloes)', count: buffaloCount, color: 'text-amber-800 bg-amber-50/50 border-amber-100/60' },
            { label: '🐕 कुत्रे (Dogs)', count: dogCount, color: 'text-sky-700 bg-sky-50/50 border-sky-100' },
            { label: '🐓 कोंबड्या (Hens)', count: henCount, color: 'text-red-700 bg-red-50/50 border-red-100' },
            { label: '🥚 अंडी (Eggs)', count: eggCount, color: 'text-orange-800 bg-orange-50/50 border-orange-100' },
            { label: '💩 शेणखत (Manure)', count: manureCount, color: 'text-amber-950 bg-amber-100/40 border-amber-200' },
            { label: '🌾 मका चारा (Fodder)', count: fodderCount, color: 'text-green-800 bg-green-50/40 border-green-200' }
          ].map((stat, idx) => (
            <div key={idx} className={`p-3 rounded-xl border shadow-2xs flex flex-col justify-between ${stat.color}`}>
              <span className="text-[11px] sm:text-xs font-bold leading-tight">{stat.label}</span>
              <span className="text-xl sm:text-2xl font-extrabold font-mono mt-1">{stat.count}</span>
            </div>
          ))}
        </section>

        {/* 4. Controls Section: Search, District & Sort */}
        <section className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="प्राण्याची जात, तालुका किंवा विक्रेत्याचे नाव शोधा..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/50 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-600 transition-all"
              />
            </div>

            {/* District Filter Dropdown */}
            <div className="md:col-span-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-600 shrink-0" />
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-600 transition-all cursor-pointer"
              >
                <option value="all">सर्व जिल्हे (All Maharashtra Districts)</option>
                {MAHARASHTRA_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    📍 {dist}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Sort Filter */}
            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-600 transition-all cursor-pointer"
              >
                <option value="newest">नवीन जाहिराती आधी (Newest First)</option>
                <option value="price-asc">किंमत: कमी ते जास्त (Price: Low to High)</option>
                <option value="price-desc">किंमत: जास्त ते कमी (Price: High to Low)</option>
              </select>
            </div>

          </div>

          {/* Active Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-50">
            <span className="text-xs font-bold text-gray-500 uppercase mr-1">वर्गवारी (Filter):</span>
            
            {[
              { id: 'all', label: 'सर्व पशू-प्राणी व साहित्य' },
              { id: 'cow', label: '🐄 गाय (Cow)' },
              { id: 'buffalo', label: '🐃 म्हैस (Buffalo)' },
              { id: 'dog', label: '🐕 कुत्रा (Dog)' },
              { id: 'hen', label: '🐓 कोंबडी (Hen)' },
              { id: 'egg', label: '🥚 अंडी (Egg)' },
              { id: 'manure', label: '💩 शेणखत (Manure)' },
              { id: 'fodder', label: '🌾 मका चारा (Fodder)' },
              { id: 'my-ads', label: `⭐ माझ्या जाहिराती (${myAdsCount})` }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                  activeTab === tab.id
                    ? 'bg-amber-600 border-amber-600 text-white shadow-xs'
                    : 'bg-white border-gray-200 hover:border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* 5. Listings Grid */}
        <div id="listings-container" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Grid className="w-5 h-5 text-amber-600" />
              {activeTab === 'my-ads' ? 'माझ्या अपलोड केलेल्या जाहिराती' : 'उपलब्ध विक्रीसाठी प्राणी'}
              <span className="text-sm font-medium text-slate-500 font-mono">
                ({filteredListings.length} जाहिराती आढळल्या)
              </span>
            </h2>
          </div>

          <AnimatePresence mode="popLayout">
            {filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map((listing, index) => (
                  <div key={listing.id} className="contents">
                    <ListingCard
                      listing={listing}
                      onViewDetails={setSelectedListing}
                      onDeleteListing={handleDeleteListing}
                    />
                    {/* Inject AdSense Banner at position #3 */}
                    {index === 1 && (
                      <AdSenseBanner
                        key={`feed-ad-${adsenseKey}`}
                        placement="feed"
                        onConfigureClick={() => setIsAdSenseModalOpen(true)}
                      />
                    )}
                  </div>
                ))}
                {/* If total listings is less than 2, also append an Ad card at the end so they can see the feature! */}
                {filteredListings.length > 0 && filteredListings.length <= 1 && (
                  <AdSenseBanner
                    key={`feed-ad-end-${adsenseKey}`}
                    placement="feed"
                    onConfigureClick={() => setIsAdSenseModalOpen(true)}
                  />
                )}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-2xl border border-gray-100 p-8 text-center flex flex-col items-center justify-center max-w-lg mx-auto shadow-xs"
              >
                <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 mb-4">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">कोणतीही जाहिरात आढळली नाही!</h3>
                <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                  {activeTab === 'my-ads' 
                    ? 'तुम्ही अद्याप कोणतीही जाहिरात टाकलेली नाही. खालील बटणावर क्लिक करून विनामूल्य पहिली जाहिरात अपलोड करा!'
                    : 'निवडलेल्या जिल्ह्यात किंवा वर्गवारीमध्ये सध्या पशू उपलब्ध नाहीत. तुमच्या भागातील पहिली जाहिरात टाकून सुरुवात करा!'}
                </p>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <PlusCircle className="w-5 h-5" />
                  पहिली मोफत जाहिरात टाका
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Additional Utility Blocks: Download App & Donation */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          {/* Download App Card */}
          <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 transform translate-x-1/4 -translate-y-1/4 w-48 h-48 bg-white/10 rounded-full blur-xl pointer-events-none" />
            <div className="relative">
              <span className="bg-white/20 text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">मोफत शेतकरी ॲप</span>
              <h3 className="text-xl sm:text-2xl font-extrabold mt-4 mb-2">महाराष्ट्र पशू बाजार मोबाईल ॲप</h3>
              <p className="text-amber-50 text-xs sm:text-sm leading-relaxed mb-6">
                तुमच्या मोबाईलमध्ये आमचे अधिकृत ॲप डाउनलोड करा आणि विना इंटरनेट देखील जुन्या जाहिराती पाहा! नवीन जाहिरातींचे नोटिफिकेशन सर्वात आधी मिळवा.
              </p>
              <ul className="space-y-2 mb-6 text-xs text-amber-100">
                <li className="flex items-center gap-2">✓ थेट कॉल आणि व्हॉट्सॲप मेसेजिंग</li>
                <li className="flex items-center gap-2">✓ झटपट फोटो अपलोड</li>
                <li className="flex items-center gap-2">✓ इंटरनेट वाचवा आणि जलद स्पीड मिळवा</li>
              </ul>
            </div>
            <button
              onClick={() => setIsDownloadModalOpen(true)}
              className="bg-white hover:bg-amber-50 text-amber-700 font-extrabold py-3 px-6 rounded-2xl text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 w-full mt-auto cursor-pointer"
            >
              📲 आताच ॲप डाउनलोड करा (Download APK)
            </button>
          </div>

          {/* Support Admin Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-1/4 -translate-y-1/4 w-48 h-48 bg-rose-50 rounded-full blur-xl pointer-events-none" />
            <div className="relative">
              <span className="bg-rose-50 text-rose-700 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">ॲडमिनला मदत</span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-4 mb-2">मदत आणि योगदान (Donate to Admin)</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6">
                आम्ही शेतकऱ्यांकडून जाहिरात टाकण्यासाठी कोणतेही कमिशन किंवा फी घेत नाही. हे व्यासपीठ पूर्णपणे मोफत ठेवण्यासाठी आणि सर्व्हरचा खर्च चालवण्यासाठी तुमचे छोटे योगदान खूप मोलाचे ठरेल!
              </p>
              <div className="bg-rose-50/50 rounded-2xl p-4 mb-6 border border-rose-100/50">
                <p className="text-xs text-rose-800 leading-relaxed font-semibold">
                  "तुमच्या मदतीमुळे महाराष्ट्रातील लाखो शेतकरी आणि पशुपालकांचे हजारो रुपये दलालांपासून (Brokers) वाचत आहेत."
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsDonateModalOpen(true)}
              className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-3 px-6 rounded-2xl text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 w-full mt-auto cursor-pointer"
            >
              ❤️ योगदान द्या (Support Now)
            </button>
          </div>
        </section>

        {/* 6. Footer Information & Safe Practices Guidance */}
        <footer className="bg-slate-900 text-slate-400 rounded-3xl p-6 sm:p-8 space-y-6 mt-12 border border-slate-800">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="space-y-3">
              <h4 className="font-bold text-white text-base">महाराष्ट्र पशू बाजार बद्दल</h4>
              <p className="leading-relaxed">
                हे महाराष्ट्रतील शेतकरी आणि पशुपालकांसाठी बनवलेले एक विनामूल्य खरेदी-विक्री व्यासपीठ आहे. येथे मोबाईल नंबर, फोटो आणि किंमत टाकून थेट व्यवहार करता येतो.
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="font-bold text-white text-base flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-500" />
                सुरक्षित खरेदीचे नियम
              </h4>
              <ul className="space-y-2 list-disc pl-4">
                <li>प्राणी स्वतः प्रत्यक्ष जाऊन खात्रीपूर्वक तपासा.</li>
                <li>दूध देणाऱ्या गाय किंवा म्हशीचे किमान २ वेळा स्वतः दूध काढून पाहा.</li>
                <li>पैसे देण्यापूर्वी लसीकरण आणि तब्येतीची खात्री करा.</li>
                <li>कधीही आगाऊ (Advance) पैसे किंवा टोकन पाठवू नका.</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-bold text-white text-base flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-500" />
                थेट संपर्क केंद्र
              </h4>
              <p className="leading-relaxed">
                जाहिरात आवडल्यास थेट "कॉल करा" किंवा "व्हॉट्सॲप" बृतीचा वापर करा. यामध्ये कोणताही मध्यस्थ (Broker) किंवा कमिशन नाही.
              </p>
              <div className="pt-2 text-xs text-slate-500">
                © २०२६ महाराष्ट्र पशू बाजार. शेतकरी हितासाठी समर्पित.
              </div>
            </div>
          </div>
        </footer>

      </main>

      {/* Floating post ad button on mobile view */}
      <div className="fixed bottom-6 right-6 z-40 sm:hidden">
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white font-bold p-4 rounded-full shadow-lg hover:shadow-xl flex items-center justify-center gap-2 cursor-pointer"
          title="जाहिरात टाका"
        >
          <PlusCircle className="w-6 h-6" />
        </button>
      </div>

      {/* 7. Modals */}
      <ListingDetailModal
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
      />

      {isAddModalOpen && (
        <AddListingModal
          onClose={() => setIsAddModalOpen(false)}
          onAddListing={handleAddListing}
        />
      )}

      {isDonateModalOpen && (
        <DonateModal
          onClose={() => setIsDonateModalOpen(false)}
        />
      )}

      {isDownloadModalOpen && (
        <DownloadModal
          listings={listings}
          onClose={() => setIsDownloadModalOpen(false)}
        />
      )}

      {isAdSenseModalOpen && (
        <AdSenseSettingsModal
          onClose={() => setIsAdSenseModalOpen(false)}
          onSave={() => setAdsenseKey((prev) => prev + 1)}
        />
      )}

      {isDeployModalOpen && (
        <DeployModal
          onClose={() => setIsDeployModalOpen(false)}
        />
      )}
    </div>
  );
}
