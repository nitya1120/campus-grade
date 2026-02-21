// ============================================
// Payment Integration (Razorpay/Stripe Placeholder)
// ============================================

export type PaymentProvider = 'razorpay' | 'stripe';

export interface PaymentConfig {
  provider: PaymentProvider;
  apiKey: string;
  amount: number; // in paise for Razorpay, cents for Stripe
  currency: string;
}

export const PREMIUM_PRICE = {
  monthly: 99, // ₹99/month
  yearly: 999, // ₹999/year
};

// Initialize Payment
export const initiatePayment = async (
  provider: PaymentProvider = 'razorpay',
  plan: 'monthly' | 'yearly' = 'monthly'
) => {
  const amount = PREMIUM_PRICE[plan];

  if (provider === 'razorpay') {
    // Razorpay Integration
    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY || 'rzp_test_xxx',
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      name: 'CampusGrade',
      description: 'Premium Subscription',
      handler: (response: any) => {
        // Handle success
        console.log('Payment successful:', response);
        // Call your API to verify and activate premium
        verifyPayment(response.razorpay_payment_id);
      },
      prefill: {
        name: '',
        email: '',
      },
      theme: {
        color: '#3B82F6',
      },
    };

    // @ts-ignore - Razorpay loaded via script
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      const rzp1 = new (window as any).Razorpay(options);
      rzp1.open();
    }
  } else if (provider === 'stripe') {
    // Stripe Integration
    console.log('Stripe payment initiated for ₹' + amount);
    // Redirect to Stripe Checkout
  }
};

const verifyPayment = async (paymentId: string) => {
  // Call your backend API to verify payment
  try {
    const response = await fetch('/api/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId }),
    });
    const data = await response.json();
    if (data.success) {
      // Activate premium
      localStorage.setItem('isPremium', 'true');
      window.location.reload();
    }
  } catch (error) {
    console.error('Payment verification failed:', error);
  }
};

// Load Razorpay Script
export const loadRazorpayScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (document.getElementById('razorpay-script')) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay script'));
    document.body.appendChild(script);
  });
};