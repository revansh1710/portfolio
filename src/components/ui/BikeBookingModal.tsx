import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { audioManager } from '../../systems/audioManager';
import { useGameStore } from '../../systems/gameState';

export const BikeBookingModal: React.FC = () => {
  const stage = useGameStore((s) => s.stage);
  const bikeBooked = useGameStore((s) => s.bikeBooked);
  const setBikeBooked = useGameStore((s) => s.setBikeBooked);
  const showToast = useGameStore((s) => s.showToast);

  const [bookingStep, setBookingStep] = useState<'SELECT' | 'SEARCHING' | 'CONFIRMED'>('SELECT');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (stage === 'WFO_BIKE_BOOKING' && !bikeBooked) {
      setBookingStep('SELECT');
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [stage, bikeBooked]);

  if (stage !== 'WFO_BIKE_BOOKING' || bikeBooked) return null;

  const handleBookRide = () => {
    audioManager.playBeep(true);
    setBookingStep('SEARCHING');
    timerRef.current = setTimeout(() => {
      audioManager.playBeep(true);
      setBookingStep('CONFIRMED');
      setBikeBooked(true);
      showToast('Rider assigned! Motorcycle is approaching Raidurg pickup.');
    }, 1100);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Book Bike Ride"
      className="fixed inset-0 z-30 flex items-center justify-center bg-charcoal/30 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-[340px] rounded-[28px] bg-light-surface border-4 border-charcoal shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="px-5 py-2.5 bg-charcoal text-cream-white flex items-center justify-between font-label text-label-sm">
          <span>09:36 AM</span>
          <span>5G · MetroHop Bike</span>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Book Bike Ride
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              Raidurg
            </span>
          </div>

          <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-light-secondary shrink-0" />
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  PICKUP
                </span>
                <span className="font-body text-body-md text-light-on-surface font-medium">
                  Raidurg Metro Station
                </span>
              </div>
            </div>
            <div className="h-px bg-light-outline-variant ml-5" />
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-light-tertiary shrink-0" />
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  DESTINATION
                </span>
                <span className="font-body text-body-md text-light-on-surface font-medium">
                  Office
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-md bg-light-primary-container border border-light-primary flex items-center justify-between">
            <div>
              <div className="font-title text-title-md text-light-on-primary-container">Bike</div>
              <div className="font-label text-label-sm text-light-on-primary-container/80">
                Fastest last-mile · Helmet included
              </div>
            </div>
            <span className="font-headline text-headline-md text-light-on-primary-container tabular-nums">
              ₹45
            </span>
          </div>

          {bookingStep === 'SEARCHING' && (
            <div className="py-3 text-center flex flex-col items-center gap-2">
              <div className="w-7 h-7 rounded-full border-2 border-light-primary border-t-transparent animate-spin" />
              <span className="font-body text-body-md text-light-on-surface-variant">
                Assigning nearby rider at Raidurg...
              </span>
            </div>
          )}

          {bookingStep === 'SELECT' && (
            <button
              type="button"
              onClick={handleBookRide}
              className="w-full py-3 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-lg hover:opacity-90"
            >
              Book Ride
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
