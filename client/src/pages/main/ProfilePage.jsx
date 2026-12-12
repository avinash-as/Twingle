import { useState, useEffect } from 'react';
import { Camera, MapPin, Calendar, Bell, Shield, Moon, LogOut, Edit, QrCode, Share2, X, Wifi, Clock, Bell as BellIcon, CheckCircle, Image as ImageIcon, RefreshCw, Grid, Trash, Check as CheckIcon, Copy, BarChart3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useBackgroundLocation } from '../../hooks/useBackgroundLocation';
import api from '../../utils/api';
import { usePushNotifications } from '../../hooks/usePushNotifications';

export default function ProfilePage() {
  const { user, updateUser, logout, isAuthenticated, connectedCount, unreadMessagesCount, profileViews } = useAuth();
  const { isTracking: bgTracking, error: bgError, startTracking: startBgTracking, stopTracking: stopBgTracking, isSupported: bgSupported } = useBackgroundLocation();
  const { isSubscribed: pushSubscribed, isLoading: pushLoading, error: pushError, subscribe: subscribePush, unsubscribe: unsubscribePush, sendTest: sendTestPush, isSupported: pushSupported } = usePushNotifications();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    isDiscoverable: true,
    gender: '',
    age: '',
    interests: [],
    genderPreference: 'any',
    agePreferenceMin: '18',
    agePreferenceMax: '120',
  });
  const [saving, setSaving] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [locationPrivacy, setLocationPrivacy] = useState({ locationSharing: false, audience: 'friends', nearbyDiscovery: false, ghostMode: false });
  const [uploading, setUploading] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [editingPhotos, setEditingPhotos] = useState(false);

  const availableInterests = ['Music', 'Sports', 'Travel', 'Food', 'Movies', 'Books', 'Gaming', 'Fitness', 'Art', 'Cooking'];

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        bio: user.bio || '',
        isDiscoverable: user.isDiscoverable !== false,
        gender: user.gender || '',
        age: user.age || '',
        interests: user.interests || [],
        genderPreference: user.genderPreference || 'any',
        agePreferenceMin: user.agePreferenceMin || '18',
        agePreferenceMax: user.agePreferenceMax || '120',
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchPrivacy = async () => {
      try {
        const res = await api.get('/users/location/privacy');
        setLocationPrivacy(res.data);
      } catch (e) {
        console.error('privacy fetch failed', e);
      }
    };
    if (user) fetchPrivacy();
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateUser(formData);
      setEditing(false);
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files ?? []).slice(0, 20 - (user?.photos?.length || 0));
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((file) => fd.append('photos', file));
    setUploading(true);
    try {
      const res = await api.post('/photos/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser({ photos: res.data.photos, avatar: res.data.avatar });
      setPhotoIndex(0);
      setEditingPhotos(false);
    } catch (err) {
      console.error('photo upload failed', err);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeletePhoto = async (url) => {
    try {
      const res = await api.delete('/photos', { data: { url } });
      updateUser({ photos: res.data.photos, avatar: res.data.avatar });
      setPhotoIndex(0);
    } catch (err) {
      console.error('photo delete failed', err);
    }
  };

  const handleSetAvatar = async (url) => {
    try {
      const res = await api.put('/photos/avatar', { url });
      updateUser({ avatar: res.data.avatar, photos: res.data.photos });
    } catch (err) {
      console.error('set avatar failed', err);
    }
  };

  const copyProfileLink = () => {
    const link = `${window.location.origin}/profile/${user?._id}`;
    navigator.clipboard.writeText(link).then(() => {
      // Could add a toast/success state here
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#08090A]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#08090A]">
      <div className="relative">
        <div className="h-48 bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500" />
        <div className="absolute bottom-0 left-0 right-0 -translate-y-1/2 px-4">
          <div className="flex flex-col items-center">
            <div className="relative mb-2">
              <Avatar src={user?.avatar} name={user?.name} size="2xl" status={user?.isOnline ? 'online' : 'offline'} />
              {user?.isVerified && (
                <div className="absolute bottom-0 right-0 w-8 h-8 bg-green-500 rounded-full border-2 border-[#08090A] flex items-center justify-center shadow-lg">
                  <CheckIcon className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">{user?.name}</h1>
              {user?.isOnline && (
                <Badge variant="success" size="sm" dot pulse>
                  Online
                </Badge>
              )}
              {user?.isVerified && (
                <Badge variant="primary" size="sm" className="gap-1">
                  <CheckIcon className="w-3 h-3 mr-1" />
                  Verified
                </Badge>
              )}
              {user?.verificationBadge && user.verificationBadge !== 'none' && (
                <Badge variant="secondary" size="sm" className="gap-1">
                  {user.verificationBadge.charAt(0).toUpperCase() + user.verificationBadge.slice(1)} Verified
                </Badge>
              )}
            </div>
            <p className="text-neutral-400 mt-1">Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}</p>
          </div>
        </div>
      </div>

      {/* Enhanced Photo Gallery */}
      <Card className="p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <ImageIcon className="w-5 h-5" />
          Photos
        </h3>
        <div className="relative">
          {/* Photo count info */}
          <div className="flex items-center justify-between text-sm text-neutral-400 mb-3">
            <span>{user?.photos?.length || 0} photos</span>
            <span className="text-primary-400 cursor-pointer" onClick={() => setEditingPhotos(true)}>
              Manage photos
            </span>
          </div>
          
          {/* Main photo display with carousel */}
          {user?.photos && user.photos.length > 0 ? (
            <div className="relative">
              {/* Main photo */}
              <div className="relative">
                <img
                  src={user.photos[photoIndex]}
                  alt={`Profile photo ${photoIndex + 1}`}
                  className="w-full h-64 object-cover rounded-xl shadow-lg transition-transform duration-300 hover:scale-[105%]"
                />
                {user.photos.length > 1 && (
                  <div className="absolute -top-2 left-2 flex items-center gap-2">
                    <button
                      onClick={() => setPhotoIndex((i) => (i - 1 + user.photos.length) % user.photos.length)}
                      className="bg-black/60 rounded-full p-2 text-white hover:bg-black/80 transition-colors"
                      aria-label="Previous photo"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 18l-6-6l6-6" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setPhotoIndex((i) => (i + 1) % user.photos.length)}
                      className="bg-black/60 rounded-full p-2 text-white hover:bg-black/80 transition-colors"
                      aria-label="Next photo"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
              
              {/* Thumbnail grid below */}
              {user.photos.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {user.photos.map((p, idx) => (
                    <div
                      key={p}
                      className={`relative flex-shrink-0 w-16 h-16 rounded-lg object-cover cursor-pointer border-2 ${idx === photoIndex ? 'border-primary-500' : 'border-transparent'} transition-border`}
                      onClick={() => setPhotoIndex(idx)}
                    >
                      <img src={p} alt="" className="w-full h-full rounded-lg" />
                      {idx === photoIndex && (
                        <div className="absolute -top-1 -right-1 bg-primary-500 text-white rounded-full w-5 h-5 text-xs font-bold flex items-center justify-center">
                          <CheckIcon className="w-3 h-3" />
                        </div>
                      )}
                      <button
                        className="absolute -top-1 -right-1 bg-black/60 rounded-full w-5 h-5 text-white text-xs flex items-center justify-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePhoto(p);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              {user.photos.length <= 1 && (
                <div className="mt-3 flex justify-center">
                  <Button variant="outline" size="sm" onClick={() => setEditingPhotos(true)}>
                    Manage photos
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 rounded-xl border-2 border-dashed border-neutral-700 bg-neutral-900/50 text-neutral-400 cursor-pointer hover:bg-neutral-800/50 transition-colors" onClick={() => setEditingPhotos(true)}>
              <ImageIcon className="w-10 h-10 mb-2" />
              <p className="text-xs">Add photos to your profile</p>
              <p className="text-xs text-neutral-500 mt-1">Tap to add up to 20 photos</p>
            </div>
          )}
        </div>
        
        {/* Photo management overlay */}
        {editingPhotos && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm animate-in flex items-center justify-center">
            <div className="bg-neutral-900/95 p-8 rounded-2xl w-full max-w-2xl animate-in">
              <h3 className="text-xl font-bold text-white mb-4">Manage Photos</h3>
              
              {/* Drag-and-drop upload area */}
              <div className="border-2 border-dashed border-neutral-600 rounded-xl p-12 mb-8 cursor-pointer hover:border-primary-500 transition-colors">
                <Camera className="w-8 h-8 mx-auto text-neutral-500" />
                <p className="text-center text-neutral-400 mb-2">Drag & drop images here</p>
                <p className="text-center text-neutral-500 text-sm">or click to upload</p>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      const files = Array.from(e.target.files).slice(0, 20 - (user?.photos?.length || 0));
                      if (files.length > 0) {
                        const fd = new FormData();
                        files.forEach((file) => fd.append('photos', file));
                        handlePhotoUpload(fd);
                      }
                    }
                  }}
                />
              </div>
              
              {/* Existing photos grid for removal */}
              {user?.photos && user.photos.length > 0 ? (
                <div className="grid grid-cols-4 gap-4 mt-6">
                  {user.photos.map((p, idx) => (
                    <div
                      key={p}
                      className={`relative p-2 bg-neutral-800 rounded-lg overflow-hidden transition-all hover:bg-neutral-700 cursor-pointer`}
                    >
                      <img
                        src={p}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePhoto(p);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-neutral-500 text-sm">No photos yet</p>
              )}
              
              <div className="mt-8 flex gap-3">
                <Button variant="outline" onClick={() => setEditingPhotos(false)}>Cancel</Button>
                <Button variant="primary" onClick={() => setEditingPhotos(false)}>Done</Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Bio & About section */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            About
          </h3>
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
            <Edit className="w-4 h-4" />
            Edit
          </Button>
        </div>
        {editing ? (
          <div className="space-y-3">
            <Input
              placeholder="Tell people about yourself..."
              value={formData.bio}
              onChange={(e) => setFormData((p) => ({ ...p, bio: e.target.value }))}
              className="w-full bg-neutral-800 border border-neutral-600 rounded-lg p-3 text-white focus:outline-none focus:border-primary-500"
            />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-neutral-300">{user.bio}</p>
            <p className="text-neutral-500 italic">No bio yet. Tap edit to add one.</p>
          </>
        )}
      </Card>

      {/* Profile Stats */}
      <Card className="p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Stats
        </h3>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <div className="text-3x font-bold text-primary-500">{user?.connectedCount || 0}</div>
            <div className="text-neutral-400 text-xs">Connections</div>
          </div>
          <div>
            <div className="text-3x font-bold text-primary-500">{user?.unreadMessagesCount || 0}</div>
            <div className="text-neutral-400 text-xs">New messages</div>
          </div>
          <div>
            <div className="text-3x font-bold text-primary-500">{user?.profileViews || 0}</div>
            <div className="text-neutral-400 text-xs">Profile views</div>
          </div>
        </div>
      </Card>

      {/* Verification & badges */}
      <Card className="p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <CheckIcon className="w-5 h-5" />
          Verification
        </h3>
        {user?.isVerified ? (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-500 rounded-full border-2 border-[#08090A] flex items-center justify-center">
              <CheckIcon className="w-4 h-4 text-white" />
            </div>
            <span className="text-neutral-300">Verified identity</span>
          </div>
        ) : (
          <p className="text-neutral-500 text-sm">Not verified yet</p>
        )}
        {user?.verificationBadge && user.verificationBadge !== 'none' && (
          <div className="mt-3 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center">
              <CheckIcon className="w-2 h-2 text-white" />
            </div>
            <span className="text-neutral-300">{user.verificationBadge.charAt(0).toUpperCase() + user.verificationBadge.slice(1)}</span>
          </div>
        )}
      </Card>

      {/* QR Code & Share */}
      <Card className="p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <QrCode className="w-5 h-5" />
          Share Profile
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => setShowQR(true)}>
            <QrCode className="w-5 h-5 mr-2" />
            Show QR Code
          </Button>
          <Button variant="outline" onClick={copyProfileLink}>
            <Copy className="w-5 h-5 mr-2" />
            Copy link
          </Button>
        </div>
        {showQR && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in" onClick={() => setShowQR(false)}>
            <Card className="w-full max-w-sm p-8 text-center animate-in" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setShowQR(false)} className="absolute top-4 right-4 p-1 text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
              <Avatar src={user?.avatar} name={user?.name} size="2xl" />
              <h3 className="text-xl font-bold text-white mt-4">{user?.name}</h3>
              <p className="text-neutral-500 mb-6">Scan to add me on Twingle</p>
              <QrCode className="w-8 h-8 mb-2" />
              <p className="text-xs text-neutral-500 mt-2">Scan to add me on Twingle</p>
              <p className="text-xs text-neutral-500 mt-1">Profile link copied to clipboard</p>
            </Card>
          </div>
        )}
      </Card>

      {/* Background Discovery */}
      <Card className="p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Wifi className="w-5 h-5" />
          Background Discovery
        </h3>
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-2 p-3 rounded-xl ${bgTracking ? 'bg-green-500/20 text-green-400' : 'bg-neutral-700/50 text-neutral-400'}`}>
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="font-medium text-white">Background Discovery</p>
            <p className="text-xs text-neutral-500">
              {bgTracking ? 'Discoverable even when app is closed' : 'Only discoverable when app is open'}
            </p>
          </div>
        </div>
        {!bgTracking && bgSupported && (
          <p className="text-xs text-neutral-500 mt-2">
            Enable to be discovered by nearby users even when Twingle is not open.
          </p>
        )}
        {bgTracking && (
          <p className="text-xs text-green-400 mt-2">
            Background tracking is active. Your location will be shared periodically.
          </p>
        )}
      </Card>

      {/* Push Notifications */}
      <Card className="p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <BellIcon className="w-5 h-5" />
          Push Notifications
        </h3>
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-2 p-3 rounded-xl ${pushSubscribed ? 'bg-purple-500/20 text-purple-400' : 'bg-neutral-700/50 text-neutral-400'}`}>
            <BellIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="font-medium text-white">Push Notifications</p>
            <p className="text-xs text-neutral-500">
              {pushSubscribed ? 'Receive notifications even when app is closed' : 'Enable to get notified about new messages and connection requests'}
            </p>
          </div>
        </div>
        {!pushSubscribed && pushSupported && (
          <p className="text-xs text-neutral-500 mt-2">
            Get notified about new connection requests and messages even when Twingle is not open.
          </p>
        )}
        {pushSubscribed && pushSupported && (
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="sm" onClick={sendTestPush} loading={pushLoading}>
              Test Notification
            </Button>
          </div>
        )}
      </Card>

      {/* Location Privacy */}
      <Card className="p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Location Privacy
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-white">Location Sharing</p>
            <p className="text-xs text-neutral-500">Share your approximate location on the map</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={locationPrivacy.locationSharing}
              onChange={async (e) => {
                const enabled = e.target.checked;
                await api.put('/users/location/sharing', { enabled, audience: enabled ? (locationPrivacy.audience || 'friends') : 'nobody' });
                setLocationPrivacy((p) => ({ ...p, locationSharing: enabled }));
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-neutral-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
          </label>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-white">Nearby Discovery</p>
            <p className="text-xs text-neutral-500">Allow others to find you nearby</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={locationPrivacy.nearbyDiscovery}
              onChange={async (e) => {
                const enabled = e.target.checked;
                await api.put('/users/nearby-discovery', { enabled });
                setLocationPrivacy((p) => ({ ...p, nearbyDiscovery: enabled }));
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-neutral-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
          </label>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-white">Ghost Mode</p>
            <p className="text-xs text-neutral-500">Hide your location from everyone</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={locationPrivacy.ghostMode}
              onChange={async (e) => {
                const enabled = e.target.checked;
                await api.put('/users/ghost-mode', { enabled });
                setLocationPrivacy((p) => ({ ...p, ghostMode: enabled, locationSharing: enabled ? false : p.locationSharing, nearbyDiscovery: enabled ? false : p.nearbyDiscovery }));
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-neutral-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
          </label>
        </div>
      </Card>

      <Button variant="danger" onClick={handleLogout} fullWidth className="mt-4">
        <LogOut className="w-5 h-5 mr-2" />
        Logout
      </Button>
    </div>
  );
}