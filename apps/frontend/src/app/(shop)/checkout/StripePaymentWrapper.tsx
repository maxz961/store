'use client';

import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { PaymentSection } from './PaymentSection';
import type { PaymentSectionProps } from './page.types';


const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface StripePaymentWrapperProps extends PaymentSectionProps {
  clientSecret: string;
}


export const StripePaymentWrapper = ({
  clientSecret,
  amount,
  isCreatingOrder,
  onSuccess,
  onBack,
}: StripePaymentWrapperProps) => (
  <Elements stripe={stripePromise} options={{ clientSecret }}>
    <PaymentSection
      amount={amount}
      isCreatingOrder={isCreatingOrder}
      onSuccess={onSuccess}
      onBack={onBack}
    />
  </Elements>
);
