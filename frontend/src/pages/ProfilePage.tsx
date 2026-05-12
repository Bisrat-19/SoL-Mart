import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import * as api from '@/lib/api';
import { ROLE_LABELS } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { User, Mail, Phone, Lock, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName ?? '');
      setEmail(user.email ?? '');
      setPhone(user.phone ?? '');
    }
  }, [user]);

  const [saving, setSaving] = useState(false);
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Always send at least one field so backend doesn't return 400 (e.g. when clearing all)
      const updates: { displayName?: string; email?: string; phone?: string } = {
        displayName: displayName.trim() || undefined,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      };
      if (Object.values(updates).every((v) => v === undefined)) {
        updates.displayName = '';
      }
      const ok = await updateProfile(updates);
      if (ok) toast.success('Profile updated');
      else toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword?.trim()) {
      toast.error('Enter your current password');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setChangingPassword(true);
    try {
      const result = await api.authChangePassword(currentPassword, newPassword);
      if (result.ok) {
        toast.success('Password changed successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(result.error || 'Failed to change password');
      }
    } catch {
      toast.error('Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <div className="animate-fade-in flex min-h-0 flex-col">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0 flex-1 items-start">
        {/* Profile info card */}
        <div className="card-panel p-6 shrink-0 overflow-visible">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border/60">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary text-2xl font-bold uppercase">
            {(displayName || user.username).charAt(0)}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {displayName.trim() || user.username}
            </h2>
            <p className="text-sm text-muted-foreground">@{user.username}</p>
            <Badge variant="secondary" className="mt-1.5 text-[10px] font-semibold">
              {ROLE_LABELS[user.role]}
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName" className="flex items-center gap-2 text-sm font-medium">
              <User className="h-4 w-4 text-muted-foreground" />
              Display name
            </Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your display name"
              className="rounded-xl"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2 text-sm font-medium">
              <Mail className="h-4 w-4 text-muted-foreground" />
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="rounded-xl"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2 text-sm font-medium">
              <Phone className="h-4 w-4 text-muted-foreground" />
              Phone
            </Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+251 ..."
              className="rounded-xl"
              autoComplete="off"
            />
          </div>
          <Button type="submit" className="rounded-xl w-full" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </Button>
        </form>
        </div>

        {/* Change password */}
        <div className="card-panel p-6 shrink-0 overflow-visible">
        <h3 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
          <Lock className="h-4 w-4 text-muted-foreground" />
          Change password
        </h3>
        <p className="text-xs text-muted-foreground mb-4">Update your password to keep your account secure.</p>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current password</Label>
            <Input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="rounded-xl"
              autoComplete="current-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newPassword">New password</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="rounded-xl pr-10"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="rounded-xl"
              autoComplete="new-password"
            />
          </div>
          <Button type="submit" variant="outline" className="rounded-xl w-full" disabled={changingPassword}>
            {changingPassword ? 'Updating…' : 'Change password'}
          </Button>
        </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
