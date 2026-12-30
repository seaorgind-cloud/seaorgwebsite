import type { RazorpayConfig } from '../types';
import { apiCreateRazorpayOrder, apiSyncUpsert } from './api';

const RAZORPAY_CONFIG_KEY = 'sea_v4_razorpay_config';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export const getRazorpayConfig = (): RazorpayConfig => {
  const saved = localStorage.getItem(RAZORPAY_CONFIG_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // fallback to default
    }
  }
  return {
    keyId: '',
    organizationName: 'Software Employees Association (SEA)',
    emailWebhookUrl: '',
    mode: 'test',
  };
};

export const saveRazorpayConfig = (config: RazorpayConfig, skipRemoteSync = false): void => {
  localStorage.setItem(RAZORPAY_CONFIG_KEY, JSON.stringify(config));
  if (!skipRemoteSync) {
    apiSyncUpsert('settings/payment', config);
  }
};

export interface RazorpayCheckoutParams {
  amountInr: number;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
  purpose: string;
  description?: string;
  orderId?: string;
  notes?: Record<string, string>;
  onSuccess: (result: {
    paymentId: string;
    orderId?: string;
    isLiveGateway: boolean;
  }) => void;
  onCancel?: () => void;
  onError?: (message: string) => void;
}

export const launchRazorpayCheckout = (params: RazorpayCheckoutParams): { launchedLive: boolean } => {
  const config = getRazorpayConfig();
  const keyId = config.keyId.trim();

  if (keyId && typeof window.Razorpay === 'function') {
    try {
      const options: Record<string, unknown> = {
        key: keyId,
        amount: Math.round(params.amountInr * 100), // Razorpay expects paise
        currency: 'INR',
        name: config.organizationName || 'Software Employees Association (SEA)',
        description: params.description || `SEA Contribution — ${params.purpose}`,
        image: '/sea-logo.png',
        prefill: {
          name: params.donorName,
          email: params.donorEmail,
          contact: params.donorPhone || '',
        },
        notes: {
          purpose: params.purpose,
          source: 'SEA Web Portal',
          ...(params.notes || {}),
        },
        theme: {
          color: '#0063C6',
        },
        handler: (response: {
          razorpay_payment_id?: string;
          razorpay_order_id?: string;
        }) => {
          params.onSuccess({
            paymentId: response.razorpay_payment_id || `pay_${Date.now()}`,
            orderId: response.razorpay_order_id,
            isLiveGateway: true,
          });
        },
        modal: {
          ondismiss: () => {
            if (params.onCancel) params.onCancel();
          },
        },
      };
      if (params.orderId) {
        options.order_id = params.orderId;
      }
      const rzp = new window.Razorpay(options);
      rzp.open();
      return { launchedLive: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to open payment checkout.';
      if (params.onError) params.onError(msg);
      return { launchedLive: false };
    }
  }

  return { launchedLive: false };
};

export const createOrderAndLaunchRazorpay = async (
  params: RazorpayCheckoutParams
): Promise<{ launchedLive: boolean }> => {
  const config = getRazorpayConfig();
  let effectiveKeyId = config.keyId.trim();
  let orderId = params.orderId;

  const orderRes = await apiCreateRazorpayOrder({
    amountInr: params.amountInr,
    receipt: `sea_${Date.now().toString().slice(-8)}`,
    notes: params.notes,
  });

  if (orderRes.ok) {
    if (orderRes.keyId && !effectiveKeyId) {
      effectiveKeyId = orderRes.keyId.trim();
      saveRazorpayConfig({ ...config, keyId: effectiveKeyId }, true);
    }
    if (orderRes.orderId) {
      orderId = orderRes.orderId;
    }
  }

  return launchRazorpayCheckout({ ...params, orderId });
};

export const launchRazorpayDonation = launchRazorpayCheckout;
