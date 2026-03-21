import { useState } from 'react';
import { Cog, User, Shield, Mail, Lock, Save, CheckCircle } from 'lucide-react';
import { changePassword } from '../features/auth/api/authApi';

export function Settings() {
    const [saving, setSaving] = useState(false);
    const [prefs, setPrefs] = useState({
        emailNotifications: true,
        twoFactor: false,
        displayName: 'John Doe',
    });
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
    });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [updatingPassword, setUpdatingPassword] = useState(false);

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => setSaving(false), 900);
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (!passwordForm.currentPassword || !passwordForm.newPassword) {
            setPasswordError('Please fill in all password fields');
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            setPasswordError('New password must be at least 6 characters');
            return;
        }

        setUpdatingPassword(true);
        try {
            // Get token from localStorage
            const token = localStorage.getItem('token') || localStorage.getItem('auth_token') || '';
            
            if (!token) {
                setPasswordError('Session expired. Please login again.');
                setUpdatingPassword(false);
                return;
            }

            const result = await changePassword(token, passwordForm.currentPassword, passwordForm.newPassword);
            setPasswordSuccess('Password updated successfully!');
            setPasswordForm({ currentPassword: '', newPassword: '' });
            setTimeout(() => setPasswordSuccess(''), 3000);
        } catch (err: any) {
            setPasswordError(err?.message || 'Failed to update password');
        } finally {
            setUpdatingPassword(false);
        }
    };
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Update account and preferences</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors">
          <Save className="w-4 h-4"/>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Account</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="display-name" className="block text-sm font-medium text-gray-700 mb-1">Display name</label>
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400"/>
                <input id="display-name" type="text" value={prefs.displayName} onChange={(e) => setPrefs({ ...prefs, displayName: e.target.value })} className="w-full px-3 py-2 border rounded-lg"/>
              </div>
            </div>

            <div>
              <label htmlFor="account-email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400"/>
                <input id="account-email" type="email" defaultValue="john.doe@example.com" className="w-full px-3 py-2 border rounded-lg"/>
              </div>
            </div>

            <div>
              <label htmlFor="two-factor" className="block text-sm font-medium text-gray-700 mb-1">Two-factor authentication</label>
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-gray-400"/>
                <label className="flex items-center gap-2" htmlFor="two-factor">
                  <input id="two-factor" type="checkbox" checked={prefs.twoFactor} onChange={(e) => setPrefs({ ...prefs, twoFactor: e.target.checked })}/>
                  <span className="text-sm">Enable 2FA</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Preferences</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Cog className="w-5 h-5 text-gray-400"/>
                <div>
                  <p className="text-sm font-medium">Email notifications</p>
                  <p className="text-xs text-gray-500">Receive updates by email</p>
                </div>
              </div>
              <input type="checkbox" checked={prefs.emailNotifications} onChange={(e) => setPrefs({ ...prefs, emailNotifications: e.target.checked })}/>
            </div>

            <div>
              <label htmlFor="current-password" className="block text-sm font-medium text-gray-700 mb-1">Change password</label>
              
              {passwordError && (
                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {passwordError}
                </div>
              )}
              
              {passwordSuccess && (
                <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  {passwordSuccess}
                </div>
              )}

              <form onSubmit={handleUpdatePassword}>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input 
                    id="current-password" 
                    type="password" 
                    placeholder="Current password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="px-3 py-2 border rounded-lg"
                  />
                  <input 
                    id="new-password" 
                    type="password" 
                    placeholder="New password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="px-3 py-2 border rounded-lg"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={updatingPassword}
                  className="mt-3 inline-flex items-center gap-2 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Lock className="w-4 h-4" /> 
                  {updatingPassword ? 'Updating...' : 'Update password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>);
}
