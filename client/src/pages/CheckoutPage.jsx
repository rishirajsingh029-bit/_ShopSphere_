import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { formatPrice, loadRazorpay } from '../utils/helpers';
import { clearCartState } from '../store/slices/cartSlice';
import Button from '../components/ui/Button';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    fullName: '', phone: '', street: '', city: '', state: '', pincode: '', country: 'India',
  });

  useEffect(() => {
    if (user?.addresses?.length) {
      const defaultAddr = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setAddress(defaultAddr);
    }
  }, [user]);

  const subtotal = items.reduce((sum, i) => sum + (i.discountPrice || i.price) * i.quantity, 0);
  const discount = coupon
    ? coupon.discountType === 'percentage'
      ? Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity)
      : coupon.discountValue
    : 0;
  const taxable = subtotal - discount;
  const tax = Math.round(taxable * 0.18 * 100) / 100;
  const shipping = subtotal >= 500 ? 0 : 49;
  const total = Math.round((taxable + tax + shipping) * 100) / 100;

  const applyCoupon = async () => {
    try {
      const { data } = await api.post('/orders/validate-coupon', { code: couponCode });
      setCoupon(data.coupon);
      toast.success('Coupon applied!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCheckout = async () => {
    if (!address.fullName || !address.street) {
      toast.error('Please fill in shipping address');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: address,
        couponCode: coupon?.code,
      });

      if (data.razorpayOrder && data.razorpayKeyId) {
        const loaded = await loadRazorpay();
        if (!loaded) {
          toast.error('Failed to load payment gateway');
          return;
        }

        const options = {
          key: data.razorpayKeyId,
          amount: data.razorpayOrder.amount,
          currency: 'INR',
          name: 'ShopSphere',
          description: 'Order Payment',
          order_id: data.razorpayOrder.id,
          handler: async (response) => {
            await api.post('/orders/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: data.order._id,
            });
            dispatch(clearCartState());
            toast.success('Payment successful!');
            navigate(`/orders/${data.order._id}`);
          },
          prefill: { name: user.name, email: user.email },
          theme: { color: '#4f46e5' },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        await api.put(`/orders/${data.order._id}/mock-pay`);
        dispatch(clearCartState());
        toast.success('Order placed successfully! (Demo mode)');
        navigate(`/orders/${data.order._id}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user || !items.length) {
    return (
      <div className="py-20 text-center">
        <p>Your cart is empty</p>
        <Button onClick={() => navigate('/products')} className="mt-4">Shop Now</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <h2 className="mb-4 text-lg font-semibold">Shipping Address</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {['fullName', 'phone', 'street', 'city', 'state', 'pincode'].map((field) => (
                <input
                  key={field}
                  placeholder={field.replace(/([A-Z])/g, ' $1').trim()}
                  value={address[field] || ''}
                  onChange={(e) => setAddress({ ...address, [field]: e.target.value })}
                  className={`rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 ${
                    field === 'street' ? 'sm:col-span-2' : ''
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <h2 className="mb-4 text-lg font-semibold">Order Items</h2>
            {items.map((item) => (
              <div key={item._id} className="mb-3 flex justify-between text-sm">
                <span>{item.name} x {item.quantity}</span>
                <span>{formatPrice((item.discountPrice || item.price) * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-4 text-lg font-semibold">Payment Summary</h2>

          <div className="mb-4 flex gap-2">
            <input
              type="text"
              placeholder="Coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            />
            <Button variant="outline" onClick={applyCoupon}>Apply</Button>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Items</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>
            )}
            <div className="flex justify-between"><span>Tax (18% GST)</span><span>{formatPrice(tax)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
          </div>

          <hr className="my-4 border-gray-200 dark:border-gray-700" />
          <div className="mb-6 flex justify-between text-xl font-bold">
            <span>Total</span><span>{formatPrice(total)}</span>
          </div>

          <Button onClick={handleCheckout} loading={loading} className="w-full">
            Pay {formatPrice(total)}
          </Button>
          <p className="mt-2 text-center text-xs text-gray-500">
            Secure payment via Razorpay (UPI, Cards, Net Banking)
          </p>
        </div>
      </div>
    </div>
  );
}
