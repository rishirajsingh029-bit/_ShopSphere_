import { useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Button from '../components/ui/Button';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [address, setAddress] = useState({
    fullName: '', phone: '', street: '', city: '', state: '', pincode: '', isDefault: true,
  });
  const [sellerForm, setSellerForm] = useState({
    storeName: '', storeDescription: '', businessEmail: '', businessPhone: '',
  });

  const updateProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profile);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', address);
      toast.success('Address added');
      setAddress({ fullName: '', phone: '', street: '', city: '', state: '', pincode: '', isDefault: false });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const becomeSeller = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/become-seller', sellerForm);
      toast.success('Seller application submitted! Awaiting admin approval.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (!user) return <div className="py-20 text-center">Please login</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">My Profile</h1>

      <form onSubmit={updateProfile} className="mb-8 rounded-xl border border-gray-200 p-6 dark:border-gray-800">
        <h2 className="mb-4 text-lg font-semibold">Personal Info</h2>
        <div className="space-y-3">
          <input
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            placeholder="Name"
            className="w-full rounded-lg border border-gray-200 px-4 py-2 dark:border-gray-700 dark:bg-gray-900"
          />
          <input
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            placeholder="Phone"
            className="w-full rounded-lg border border-gray-200 px-4 py-2 dark:border-gray-700 dark:bg-gray-900"
          />
          <p className="text-sm text-gray-500">Email: {user.email}</p>
          <p className="text-sm text-gray-500">Role: <span className="capitalize font-medium">{user.role}</span></p>
        </div>
        <Button type="submit" className="mt-4">Save Changes</Button>
      </form>

      <form onSubmit={addAddress} className="mb-8 rounded-xl border border-gray-200 p-6 dark:border-gray-800">
        <h2 className="mb-4 text-lg font-semibold">Add Address</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {['fullName', 'phone', 'street', 'city', 'state', 'pincode'].map((f) => (
            <input
              key={f}
              placeholder={f.replace(/([A-Z])/g, ' $1')}
              value={address[f]}
              onChange={(e) => setAddress({ ...address, [f]: e.target.value })}
              className={`rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 ${f === 'street' ? 'sm:col-span-2' : ''}`}
            />
          ))}
        </div>
        <Button type="submit" className="mt-4">Add Address</Button>
      </form>

      {user.role === 'customer' && (
        <form onSubmit={becomeSeller} className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-4 text-lg font-semibold">Become a Seller</h2>
          <div className="space-y-3">
            <input
              placeholder="Store Name"
              value={sellerForm.storeName}
              onChange={(e) => setSellerForm({ ...sellerForm, storeName: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 dark:border-gray-700 dark:bg-gray-900"
              required
            />
            <textarea
              placeholder="Store Description"
              value={sellerForm.storeDescription}
              onChange={(e) => setSellerForm({ ...sellerForm, storeDescription: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 dark:border-gray-700 dark:bg-gray-900"
              rows={3}
            />
          </div>
          <Button type="submit" className="mt-4">Apply as Seller</Button>
        </form>
      )}
    </div>
  );
}
