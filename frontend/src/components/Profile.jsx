import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { toast } from 'react-hot-toast';
import { User, Mail, Camera, Lock, Save, Loader } from 'lucide-react';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('details');
    const [loading, setLoading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [userDetails, setUserDetails] = useState({
        full_name: '',
        email: ''
    });
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const data = await authService.getProfile();
            setUserDetails({
                full_name: data.user.full_name,
                email: data.user.email
            });
        } catch (error) {
            toast.error('Erreur lors du chargement du profil');
        }
    };

    const handleDetailsSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await authService.updateProfile(userDetails);
            await updateUser(); // Update global context
            toast.success('Profil mis à jour avec succès');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            return toast.error('Les nouveaux mots de passe ne correspondent pas');
        }
        setLoading(true);
        try {
            await authService.updatePassword({
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword
            });
            toast.success('Mot de passe modifié avec succès');
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Erreur lors du changement de mot de passe');
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Optimistic UI: Show local preview immediately
        const objectUrl = URL.createObjectURL(file);
        setPreviewImage(objectUrl);

        const formData = new FormData();
        formData.append('photo', file);

        const loadingToast = toast.loading('Upload en cours...');
        try {
            await authService.uploadPhoto(formData);
            await updateUser(); // Update global context to refresh header image
            toast.success('Photo de profil mise à jour');
        } catch (error) {
            toast.error('Erreur lors de l\'upload');
            setPreviewImage(null); // Revert on error
        } finally {
            toast.dismiss(loadingToast);
        }
    };

    // Helper pour l'URL de l'image
    const getPhotoUrl = (path) => {
        if (!path) return null;
        return `http://localhost:5000/${path}`;
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 rounded-lg shadow-xl overflow-hidden transition-colors">
                <div className="md:flex">
                    {/* Sidebar */}
                    <div className="md:w-1/3 bg-gray-50 dark:bg-slate-900 border-r border-gray-200 dark:border-slate-700 p-6">
                        <div className="text-center mb-6">
                            <div className="relative inline-block">


                                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white dark:border-slate-700 shadow-lg mx-auto bg-gray-200 dark:bg-slate-700 flex items-center justify-center">
                                    {(previewImage || user?.profile_photo) ? (
                                        <img
                                            src={previewImage || getPhotoUrl(user?.profile_photo)}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <User size={64} className="text-gray-400" />
                                    )}
                                </div>
                                <label className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full text-white cursor-pointer hover:bg-blue-700 transition shadow-md">
                                    <Camera size={16} />
                                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                                </label>
                            </div>
                            <h2 className="mt-4 text-xl font-bold text-gray-800 dark:text-white">{userDetails.full_name || 'Utilisateur'}</h2>
                            <p className="text-gray-500 dark:text-gray-400">{userDetails.email}</p>
                        </div>

                        <nav className="space-y-2">
                            <button
                                onClick={() => setActiveTab('details')}
                                className={`w-full flex items-center p-3 rounded-lg transition ${activeTab === 'details' ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'
                                    }`}
                            >
                                <User size={20} className="mr-3" />
                                Informations personnelles
                            </button>
                            <button
                                onClick={() => setActiveTab('password')}
                                className={`w-full flex items-center p-3 rounded-lg transition ${activeTab === 'password' ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'
                                    }`}
                            >
                                <Lock size={20} className="mr-3" />
                                Sécurité
                            </button>
                        </nav>
                    </div>

                    {/* Content */}
                    <div className="md:w-2/3 p-8">
                        {activeTab === 'details' && (
                            <div>
                                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Informations personnelles</h2>
                                <form onSubmit={handleDetailsSubmit} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nom complet</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-3 text-gray-400" size={20} />
                                            <input
                                                type="text"
                                                value={userDetails.full_name}
                                                onChange={(e) => setUserDetails({ ...userDetails, full_name: e.target.value })}
                                                className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                                            <input
                                                type="email"
                                                value={userDetails.email}
                                                onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
                                                className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition flex items-center justify-center"
                                    >
                                        {loading ? <Loader className="animate-spin mr-2" size={20} /> : <Save className="mr-2" size={20} />}
                                        Enregistrer les modifications
                                    </button>
                                </form>
                            </div>
                        )}

                        {activeTab === 'password' && (
                            <div>
                                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Changer le mot de passe</h2>
                                <form onSubmit={handlePasswordSubmit} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Mot de passe actuel</label>
                                        <input
                                            type="password"
                                            value={passwords.currentPassword}
                                            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                                            className="w-full px-4 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nouveau mot de passe</label>
                                        <input
                                            type="password"
                                            value={passwords.newPassword}
                                            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                            className="w-full px-4 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirmer le mot de passe</label>
                                        <input
                                            type="password"
                                            value={passwords.confirmPassword}
                                            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                            className="w-full px-4 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition flex items-center justify-center"
                                    >
                                        {loading ? <Loader className="animate-spin mr-2" size={20} /> : <Save className="mr-2" size={20} />}
                                        Mettre à jour le mot de passe
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
