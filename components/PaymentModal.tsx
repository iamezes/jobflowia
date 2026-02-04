import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// REMPLACER PAR VOTRE CLÉ PUBLIQUE STRIPE (Celle-ci est une clé de test standard Stripe)
const stripePromise = loadStripe('pk_test_51MzxyzK09...'); 

interface Props {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    name: string;
    price: string;
    period?: string;
  } | null;
  onSuccess: () => void;
}

const CheckoutForm: React.FC<{ onSuccess: () => void; price: string }> = ({ onSuccess, price }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    // Simulation et délai
    await new Promise(resolve => setTimeout(resolve, 2000));

    const cardElement = elements.getElement(CardElement);
    
    if (cardElement) {
        // Simple validation locale pour l'exemple
        const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
            type: 'card',
            card: cardElement,
        });

        if (stripeError) {
            setError(stripeError.message || "Une erreur est survenue");
            setProcessing(false);
        } else {
            console.log('PaymentMethod:', paymentMethod);
            setProcessing(false);
            onSuccess();
        }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl border border-gray-200 dark:border-gray-600 transition-colors">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Informations de carte</label>
        {/* Important: Le conteneur Stripe reste blanc ou gris très clair pour assurer la lisibilité de l'input standard */}
        <div className="p-3 bg-white border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all">
            <CardElement options={{
                style: {
                    base: {
                        fontSize: '16px',
                        color: '#424770', // Couleur standard sombre pour le fond blanc
                        '::placeholder': {
                            color: '#aab7c4',
                        },
                    },
                    invalid: {
                        color: '#9e2146',
                    },
                },
                hidePostalCode: true 
            }} />
        </div>
      </div>

      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full bg-indigo-600 text-white font-bold py-3.5 rounded-xl hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
      >
        {processing ? (
             <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Traitement sécurisé...
             </>
        ) : (
            `Payer ${price}`
        )}
      </button>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center border border-red-100 dark:border-red-900/30">
             <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             {error}
        </div>
      )}

      <div className="flex items-center justify-center space-x-2 text-xs text-gray-400 dark:text-gray-500">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
        <span>Paiement chiffré SSL 256-bit via Stripe</span>
      </div>
    </form>
  );
};

const PaymentModal: React.FC<Props> = ({ isOpen, onClose, plan, onSuccess }) => {
  if (!isOpen || !plan) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up transition-colors">
        {/* Header */}
        <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <h3 className="font-bold text-gray-900 dark:text-white">Récapitulatif de commande</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        <div className="p-6">
            {/* Plan Details */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">{plan.name}</p>
                    <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{plan.price}</p>
                </div>
                {plan.period && (
                    <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-bold uppercase">
                        {plan.period}
                    </span>
                )}
            </div>

            {/* Stripe Elements Provider */}
            <Elements stripe={stripePromise}>
                <CheckoutForm onSuccess={onSuccess} price={plan.price} />
            </Elements>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;